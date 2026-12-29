/**
 * Same-document view transitions, and a palette switch built on them.
 *
 * Cross-document route transitions need no JS at all (see fx-transitions.css).
 * This covers the cases that stay on one page: changing the palette, or any
 * other state swap you want animated with the same effect language.
 */

import { isThemeId, type ThemeId } from "../themes";
import { EVENT_THEME, RUN_DATASET_KEY, STORE } from "./constants";
import { motion } from "./motion";
import { storage } from "./storage";

export type TransitionKind = "theme" | "lab" | "page" | "local";

const root = (): HTMLElement => document.documentElement;
let runSeq = 0;

/**
 * Runs `change` inside a view transition tagged `kind`, so the CSS can pick the
 * right animation. Falls back to calling `change` directly when the browser has
 * no support or motion is reduced.
 */
export function runTransition(kind: TransitionKind, change: () => void): ViewTransition | null {
  if (!document.startViewTransition || motion.reduced()) {
    change();
    return null;
  }
  const seq = ++runSeq;
  root().dataset[RUN_DATASET_KEY] = kind;
  const tr = document.startViewTransition(change);
  const clear = (): void => {
    if (runSeq === seq) delete root().dataset[RUN_DATASET_KEY];
  };
  const noop = (): void => {};
  void tr.ready.catch(noop);
  void tr.updateCallbackDone.catch(noop);
  void tr.finished.then(clear, clear);
  return tr;
}

/**
 * Circle reveal grows from `origin` to the FARTHEST corner, so it finishes
 * exactly when it has covered the viewport rather than long before.
 */
function setOrigin(x: number, y: number): void {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const s = root().style;
  s.setProperty("--fx-vt-x", `${x}px`);
  s.setProperty("--fx-vt-y", `${y}px`);
  s.setProperty("--fx-vt-r", `${Math.ceil(r)}px`);
}

/** `onApplied` runs inside the transition, right after the attribute changes. */
export function setTheme(id: ThemeId, origin?: { x: number; y: number }, onApplied?: () => void): void {
  const apply = (): void => {
    root().setAttribute("data-theme", id);
    storage.set(STORE.theme, id);
    document.dispatchEvent(new CustomEvent(EVENT_THEME, { detail: id }));
    onApplied?.();
  };
  setOrigin(origin?.x ?? innerWidth / 2, origin?.y ?? innerHeight / 2);
  runTransition("theme", apply);
}

/** Validates `id`, derives the transition origin from `source`, and applies the theme. */
export function pickTheme(id: string, source: Element | null, onApplied?: (theme: ThemeId) => void): boolean {
  if (!isThemeId(id)) return false;
  const r = source?.getBoundingClientRect();
  const origin = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined;
  setTheme(id, origin, onApplied ? () => onApplied(id) : undefined);
  return true;
}
