/**
 * The tmux session scene: wires the pieces together.
 *
 *   glyphs.ts    name art from a glyph table
 *   intro.ts     decode, sweep and typed shell, as a function of time
 *   solid3d.ts   the ASCII 3D renderer (pure)
 *   figure.ts    pane 1: sizing, spin and the DOM write
 *   projects.ts  pane 2: selection over server-rendered rows
 *   commands.ts  the `:` command line (pure)
 *   terminal.ts  command output into pane 0
 *   keys.ts      the key map (pure)    panes.ts   focus and the key glue
 *
 * The page renders all the text (name, projects, links). This script only makes
 * it move and respond; with it disabled the page is still a readable session.
 *
 * Nothing runs at import time: call `mountTmux` with the scene root.
 */

import { createTerminal } from "../../console/terminal";
import { createLoop, freezeParam, motion, setTheme } from "../../fx";
import { isThemeId, themes } from "../../themes";
import { requireEl, type SceneHandle } from "../mount";
import type { SceneProps } from "../types";
import { type CommandContext, type CommandResult, type PaneIndex, runCommand } from "./commands";
import { createFigureControl } from "./figure";
import { nameArt } from "./glyphs";
import { createIntro } from "./intro";
import { createPanes } from "./panes";
import { isFigureMode } from "./previews";
import { aboutParagraphs, introScript } from "./profile";
import { createProjectList } from "./projects";

export type TmuxMount = SceneHandle;

/** The figure's rest angle for the reduced-motion frame: top face and the core visible. */
const STATIC_FIGURE_TIME = 3.4;
const STATUS_MS = 5000;
const FIGURE_FPS = 30;
const INTRO_HINT = "# try  :help  ·  :theme nord  ·  j k Enter in the project list";

function isSceneProps(v: unknown): v is SceneProps {
  if (typeof v !== "object" || v === null) return false;
  const obj = v as Record<string, unknown>;
  return typeof obj.identity === "object" && obj.identity !== null && Array.isArray(obj.projects);
}

/** Reads the props the component serialised onto the root. */
export function readSceneProps(root: HTMLElement): SceneProps | null {
  const raw = root.dataset.tmuxProps;
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isSceneProps(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const required = <T extends HTMLElement>(root: HTMLElement, selector: string): T =>
  requireEl<T>(root, selector, "tmux scene");

export function mountTmux(root: HTMLElement, props?: SceneProps): TmuxMount {
  const data = props ?? readSceneProps(root);
  if (!data) throw new Error("tmux scene: no props");
  const { identity, projects } = data;
  const q = <T extends HTMLElement>(sel: string): T => required<T>(root, sel);

  // the pieces
  const term = q("[data-tmux-term]");
  const terminal = createTerminal(q("[data-tmux-log]"), term);
  const stage = q("[data-tmux-stage]");
  const figReset = root.querySelector<HTMLButtonElement>("[data-tmux-fig-reset]") ?? undefined;
  const titleEl = root.querySelector<HTMLElement>("[data-tmux-fig-title]");
  const badgeEl = root.querySelector<HTMLElement>("[data-tmux-fig-badge]");
  const captionEl = root.querySelector<HTMLElement>("[data-tmux-fig-cap]");
  const legendEl = root.querySelector<HTMLElement>("[data-tmux-legend]");
  const figure = createFigureControl({
    stage,
    pre: q("[data-tmux-fig]"),
    probe: q("[data-tmux-probe]"),
    readout: q("[data-tmux-readout]"),
    ...(titleEl ? { titleEl } : {}),
    ...(badgeEl ? { badgeEl } : {}),
    ...(captionEl ? { captionEl } : {}),
    ...(legendEl ? { legendEl } : {}),
    ...(figReset ? { resetEl: figReset } : {}),
  });
  const setPreview = (slug: string | null): void => {
    const next = isFigureMode(slug) ? slug : "hex";
    figure.setMode(next, { redrawNow: !loop.running, burst: !motion.reduced() && freezeParam() === null });
  };
  const list = createProjectList(root, { onPreview: setPreview });
  const onResetClick = (): void => setPreview("hex");
  figReset?.addEventListener("click", onResetClick);
  const intro = createIntro({
    art: nameArt(identity.name),
    artEl: q("[data-tmux-art]"),
    sweepEl: q("[data-tmux-sweep]"),
    scriptEl: q("[data-tmux-script]"),
    script: introScript(identity, projects, root.hasAttribute("data-tmux-embedded")),
    hint: matchMedia("(hover: hover) and (pointer: fine)").matches ? INTRO_HINT : "# try  :help  ·  :theme nord",
  });

  // the command line
  const input = q<HTMLInputElement>("[data-tmux-cmd]");
  const form = q<HTMLFormElement>("[data-tmux-form]");
  const status = q("[data-tmux-msg]");
  const history: string[] = [];
  let historyAt = 0;
  let statusTimer = 0;

  const paneEls = [...root.querySelectorAll<HTMLElement>("[data-tmux-pane]")] as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ];
  const targets: [HTMLElement, HTMLElement, HTMLElement] = [paneEls[0], paneEls[1], q("[data-tmux-list]")];

  const panes = createPanes({
    root,
    panes: paneEls,
    targets,
    command: input,
    prefixBadge: q("[data-tmux-prefix]"),
    live: () => ({
      historyLength: history.length,
      projectIndex: list.index,
      projectCount: list.count,
      termCanScrollUp: term.scrollTop > 0,
      termCanScrollDown: term.scrollTop + term.clientHeight < term.scrollHeight - 1,
    }),
    handlers: {
      projectMove: (d) => list.move(d),
      projectJump: (to) => list.jump(to),
      projectOpen: () => list.openSelected(),
      figureNudge: (dir) => figure.nudge(dir, !loop.running),
      termScroll: (dy) => term.scrollBy(0, dy),
      commandFocus: () => input.focus(),
      commandLeave: () => {
        input.value = "";
        targets[panes.active].focus({ preventScroll: true });
      },
      history: (dir) => {
        if (!history.length) return false;
        historyAt = Math.min(history.length, Math.max(0, historyAt + dir));
        input.value = history[historyAt] ?? "";
        return true;
      },
    },
  });

  function flash(text: string, error: boolean): void {
    status.textContent = text;
    status.classList.toggle("err", error);
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ""), STATUS_MS);
  }

  /** Context for the pure command runner, read fresh so a palette change shows. */
  function commandContext(): CommandContext {
    const anchors = (sel: string): HTMLAnchorElement[] => [...root.querySelectorAll<HTMLAnchorElement>(sel)];
    return {
      identity,
      projects,
      themes,
      currentTheme: document.documentElement.getAttribute("data-theme"),
      windows: anchors("[data-tmux-win]").map((a) => ({
        href: a.getAttribute("href") ?? "/",
        label: a.dataset.label ?? a.textContent ?? "",
      })),
      contact: anchors("[data-tmux-contact]").map((a) => ({
        label: a.dataset.label ?? "",
        href: a.href,
        text: a.textContent ?? "",
      })),
      about: aboutParagraphs(identity),
    };
  }

  function execute(result: CommandResult): void {
    for (const e of result.effects) {
      if (e.type === "clear") terminal.clear();
      else if (e.type === "theme" && isThemeId(e.id)) {
        const r = input.getBoundingClientRect();
        setTheme(e.id, { x: r.left + 20, y: r.top });
      } else if (e.type === "focus-pane") panes.focusPane(e.pane as PaneIndex);
    }
    terminal.print(result.lines);
    if (result.status) flash(result.status.text, result.status.error);
  }

  const onSubmit = (e: SubmitEvent): void => {
    e.preventDefault();
    const value = input.value;
    input.value = "";
    const line = value.trim().replace(/^:\s*/, "");
    if (line) {
      history.push(line);
      historyAt = history.length;
    }
    execute(runCommand(value, commandContext()));
  };
  form.addEventListener("submit", onSubmit);

  // the loop: the intro and the figure share one clock
  const loop = createLoop({
    // the whole session, not pane 1: on a narrow screen the figure is below the
    // fold, and the intro in pane 0 must still run while it is read
    host: q("[data-tmux-session]"),
    maxFps: FIGURE_FPS,
    restTime: intro.doneAt + 1,
    waitForFonts: true,
    build: () => {
      const r = stage.getBoundingClientRect();
      figure.build(r.width, r.height);
    },
    update: (_t, dt) => figure.update(dt),
    render: (t, info) => {
      const frozen = freezeParam() !== null;
      const resting = info.still && !frozen;
      // Show the settled shell intro on deterministic captures (?freeze >= 1.5) while keeping ?freeze < 1.5 mid-decode.
      intro.apply(frozen && t >= 1.5 ? Math.max(t, intro.doneAt + 1) : t, resting);
      figure.render(resting ? STATIC_FIGURE_TIME : t);
    },
  });
  loop.start();

  return {
    destroy(): void {
      loop.destroy();
      panes.destroy();
      list.destroy();
      figure.destroy();
      figReset?.removeEventListener("click", onResetClick);
      form.removeEventListener("submit", onSubmit);
      clearTimeout(statusTimer);
    },
  };
}
