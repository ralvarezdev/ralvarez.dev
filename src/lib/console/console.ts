/**
 * The site console: a command line in a modal <dialog>, reachable from every
 * page. Loaded on demand (see components/Console.astro), so a visitor who
 * never opens it never downloads this file.
 *
 * <dialog>.showModal() gives the focus trap, Esc to close, inert background and
 * focus return for free; none of it is reimplemented here.
 */

import { isRouteEffect, motion, setTheme } from "../fx";
import { isThemeId } from "../themes";
import { type ConsoleContext, complete, type Effect, runCommand, suggestions } from "./commands";
import type { OutputLine } from "./core";
import { createTerminal } from "./terminal";

type StaticContext = Pick<
  ConsoleContext,
  "themes" | "routes" | "projects" | "contact" | "about" | "facts" | "whoami" | "neofetch" | "files"
>;

export interface SiteConsole {
  open(): Promise<void>;
}

function isStaticContext(v: unknown): v is StaticContext {
  if (typeof v !== "object" || v === null) return false;
  const obj = v as Record<string, unknown>;
  return (
    Array.isArray(obj.themes) &&
    Array.isArray(obj.routes) &&
    Array.isArray(obj.projects) &&
    Array.isArray(obj.contact) &&
    Array.isArray(obj.about) &&
    Array.isArray(obj.facts) &&
    Array.isArray(obj.neofetch) &&
    typeof obj.whoami === "object" &&
    obj.whoami !== null &&
    typeof obj.files === "object" &&
    obj.files !== null
  );
}

const DATA_URL = "/console.json";

export function mountConsole(dialog: HTMLDialogElement): SiteConsole {
  const q = <T extends HTMLElement>(sel: string): T => {
    const el = dialog.querySelector<T>(sel);
    if (!el) throw new Error(`console: missing ${sel}`);
    return el;
  };
  const log = q<HTMLElement>("[data-fxc-log]");
  const form = q<HTMLFormElement>("[data-fxc-form]");
  const input = q<HTMLInputElement>("[data-fxc-input]");
  const suggest = q<HTMLElement>("[data-fxc-suggest]");
  const terminal = createTerminal(log, log);

  const ac = new AbortController();
  const history: string[] = [];
  let historyAt = 0;
  let data: StaticContext | null = null;
  let greeted = false;

  async function load(): Promise<StaticContext> {
    if (data) return data;
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`console: ${res.status}`);
    const parsed: unknown = await res.json();
    if (!isStaticContext(parsed)) throw new Error("console: invalid payload shape");
    data = parsed;
    return data;
  }

  /** Static data from /console.json plus what only the page knows right now. */
  function context(base: StaticContext): ConsoleContext {
    return {
      ...base,
      currentTheme: document.documentElement.getAttribute("data-theme"),
      routeEffect: motion.routeEffect(),
      speed: motion.speed(),
      reduced: motion.reduced(),
    };
  }

  function apply(effect: Effect): void {
    switch (effect.type) {
      case "clear":
        terminal.clear();
        break;
      case "close":
        dialog.close();
        break;
      case "theme": {
        if (!isThemeId(effect.id)) break;
        const r = input.getBoundingClientRect();
        setTheme(effect.id, { x: r.left + 20, y: r.top });
        break;
      }
      case "route":
        if (isRouteEffect(effect.effect)) motion.setRouteEffect(effect.effect);
        break;
      case "speed":
        motion.setSpeed(effect.value);
        break;
      case "reduce":
        motion.setOverride(effect.on);
        break;
      case "goto":
        dialog.close();
        location.assign(effect.href);
        break;
      case "play":
        // Let the console get out of the way first so the animation is seen.
        dialog.close();
        void runPlay(effect.name);
        break;
    }
  }

  async function runPlay(name: string): Promise<void> {
    const [{ play }, base] = await Promise.all([import("./play"), load()]);
    await play(name, base);
  }

  function print(lines: OutputLine[]): void {
    terminal.print(lines);
  }

  /** One-click starters, drawn once from the static context. */
  function renderSuggestions(base: StaticContext): void {
    if (suggest.childElementCount) return;
    for (const s of suggestions(base)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fxc-chip";
      b.textContent = s;
      b.addEventListener("click", () => {
        input.value = s;
        void submit();
        input.focus();
      });
      suggest.append(b);
    }
    suggest.hidden = false;
  }

  async function submit(): Promise<void> {
    const value = input.value;
    input.value = "";
    const line = value.trim().replace(/^:\s*/, "");
    if (line) {
      history.push(line);
      historyAt = history.length;
    }
    const result = runCommand(value, context(await load()));
    result.effects.forEach(apply);
    print(result.lines);
  }

  async function tab(): Promise<void> {
    const ctx = context(await load());
    const matches = complete(input.value, ctx);
    if (!matches.length) return;
    const head = input.value.replace(/\S*$/, "");
    if (matches.length === 1) {
      input.value = `${head}${matches[0]} `;
      return;
    }
    // Several candidates: extend to their common prefix and list them.
    let prefix = matches[0] ?? "";
    for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
    input.value = `${head}${prefix}`;
    print([{ kind: "text", text: matches.join("  "), tone: "muted" }]);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void submit();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      void tab();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      historyAt = Math.min(history.length, Math.max(0, historyAt + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = history[historyAt] ?? "";
    }
  });

  // A click on the backdrop lands on the <dialog> itself, outside its box.
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dialog.close();
  });

  // The on-screen keyboard shrinks the visual viewport but not the layout one,
  // so a dialog sized in viewport units can end up behind it. Track the visual
  // viewport and keep the dialog inside what is actually visible.
  const vv = window.visualViewport;
  function fitViewport(): void {
    if (!vv) return;
    dialog.style.setProperty("--fxc-h", `${Math.max(180, vv.height - 24)}px`);
    dialog.style.setProperty("--fxc-top", `${vv.offsetTop + 8}px`);
  }
  vv?.addEventListener("resize", fitViewport, { signal: ac.signal });
  vv?.addEventListener("scroll", fitViewport, { signal: ac.signal });
  fitViewport();

  return {
    async open(): Promise<void> {
      fitViewport();
      if (!dialog.open) dialog.showModal();
      input.focus();
      if (greeted) return;
      greeted = true;
      try {
        const base = await load();
        renderSuggestions(base);
        print([{ kind: "text", text: "type help for commands · Tab completes · Esc closes", tone: "muted" }]);
      } catch {
        print([{ kind: "text", text: "could not load the console data; reload the page and try again", tone: "err" }]);
        greeted = false;
      }
    },
  };
}
