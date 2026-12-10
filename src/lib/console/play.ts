/**
 * The animations behind `play`. Loaded only when one is chosen.
 *
 * Three kinds, see catalog.ts:
 *   transition  runs on the current page, using the same CSS the real route
 *               and palette changes use
 *   overlay     the boot sequence, drawn over the page
 *   scene       /play/<scene> in a full-screen frame, so the scene runs exactly
 *               as on its own page and is gone when the frame is removed
 */

import { ATTR, bootLines, EVENT_REPLAY, initReveal, motion, runBoot, runTransition, setTheme } from "../fx";
import { isThemeId } from "../themes";
import { PLAYABLES } from "./catalog";

export interface PlayContext {
  themes: readonly { id: string; label: string }[];
  routes: readonly { href: string; label: string }[];
}

const root = document.documentElement;
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const scaled = (ms: number): number => ms * motion.speed();

/** The palette that is not the current one, so a transition has something to show. */
function otherTheme(ctx: PlayContext): string | null {
  const current = root.getAttribute("data-theme");
  return ctx.themes.find((t) => t.id !== current)?.id ?? null;
}

/**
 * Plays a route-style transition by swapping the palette and swapping it back.
 * The palette is set on <html> directly, not through setTheme, so nothing is
 * saved and the visitor's choice is untouched.
 */
async function transition(effect: string, ctx: PlayContext): Promise<void> {
  const original = root.getAttribute("data-theme");
  const other = otherTheme(ctx);
  if (!original || !other) return;
  const before = root.getAttribute(ATTR.routeEffect);
  root.setAttribute(ATTR.routeEffect, effect);
  try {
    for (const next of [other, original]) {
      const tr = runTransition("page", () => root.setAttribute("data-theme", next));
      await (tr?.finished ?? Promise.resolve());
      await wait(scaled(420));
    }
  } finally {
    root.setAttribute("data-theme", original);
    if (before) root.setAttribute(ATTR.routeEffect, before);
  }
}

/** The palette change growing from the middle of the screen, then back. */
async function circle(ctx: PlayContext): Promise<void> {
  const original = root.getAttribute("data-theme");
  const other = otherTheme(ctx);
  if (!original || !other || !isThemeId(original) || !isThemeId(other)) return;
  const mid = { x: innerWidth / 2, y: innerHeight / 2 };
  setTheme(other, mid);
  await wait(scaled(1100));
  setTheme(original, mid);
}

/** Replays the scan reveal on the sections of the current page. */
function reveal(): void {
  const targets = document.querySelectorAll<HTMLElement>("main .fx-frame, main .fx-label, main h1, main h2");
  targets.forEach((el) => el.setAttribute("data-fx-reveal", ""));
  if (!targets.length) return;
  initReveal().replay();
  window.dispatchEvent(new Event(EVENT_REPLAY));
}

/** The boot sequence, typed over the page. Any key or a click skips it. */
function boot(ctx: PlayContext): Promise<void> {
  return runBoot(bootLines(ctx.themes, ctx.routes));
}

/** /play/<scene> in a modal frame. Esc, the button, or a click on the backdrop closes it. */
function frame(scene: string, title: string): void {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const dialog = document.createElement("dialog");
  dialog.className = "fxp";
  dialog.setAttribute("aria-label", title);

  const head = document.createElement("div");
  head.className = "fxp-head";
  const label = document.createElement("span");
  label.textContent = `play · ${title}`;
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "esc";
  close.setAttribute("aria-label", `Close ${title}`);
  close.addEventListener("click", () => dialog.close());
  head.append(label, close);

  const iframe = document.createElement("iframe");
  iframe.src = `/play/${scene}`;
  iframe.title = title;

  // An iframe reports no error for an HTTP 404; it loads the error page. A scene
  // page always holds a [data-fx-scene] root, so its absence means it failed.
  const failed = (): void => {
    const msg = document.createElement("p");
    msg.className = "fxp-err";
    msg.setAttribute("role", "alert");
    msg.textContent = `Could not load ${title}. Press esc to close.`;
    iframe.replaceWith(msg);
    close.focus();
  };
  iframe.addEventListener("error", failed);
  iframe.addEventListener("load", () => {
    if (!iframe.contentDocument?.querySelector("[data-fx-scene]")) {
      failed();
      return;
    }
    // Esc pressed inside the frame never reaches the dialog; forward it.
    iframe.contentWindow?.addEventListener("keydown", (e) => {
      if (e.key === "Escape") dialog.close();
    });
    iframe.focus();
  });

  dialog.append(head, iframe);
  dialog.addEventListener("close", () => {
    dialog.remove();
    if (opener?.isConnected) opener.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
}

export async function play(name: string, ctx: PlayContext): Promise<void> {
  const entry = PLAYABLES.find((p) => p.name === name);
  if (!entry) return;
  switch (entry.kind) {
    case "scene":
      frame(name, name);
      return;
    case "overlay":
      await boot(ctx);
      return;
    case "transition":
      if (name === "circle") await circle(ctx);
      else if (name === "reveal") reveal();
      else await transition(name, ctx);
  }
}
