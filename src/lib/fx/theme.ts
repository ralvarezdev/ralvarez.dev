/**
 * Same-document view transitions, and a palette switch built on them.
 *
 * Cross-document route transitions need no JS at all (see fx-transitions.css).
 * This covers the cases that stay on one page: changing the palette, or any
 * other state swap you want animated with the same effect language.
 */

import { motion } from './motion';

export type TransitionKind = 'theme' | 'lab' | 'page';

const root = (): HTMLElement => document.documentElement;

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
  root().dataset.fxRun = kind;
  const tr = document.startViewTransition(change);
  void tr.finished.finally(() => {
    delete root().dataset.fxRun;
  });
  return tr;
}

/**
 * Circle reveal grows from `origin` to the FARTHEST corner, so it finishes
 * exactly when it has covered the viewport rather than long before.
 */
function setOrigin(x: number, y: number): void {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const s = root().style;
  s.setProperty('--fx-vt-x', `${x}px`);
  s.setProperty('--fx-vt-y', `${y}px`);
  s.setProperty('--fx-vt-r', `${Math.ceil(r)}px`);
}

/** Same storage key the site's ThemePicker uses, so the two stay in step. */
const THEME_KEY = 'theme';

export function setTheme(id: string, origin?: { x: number; y: number }): void {
  const apply = (): void => {
    root().setAttribute('data-theme', id);
    try {
      localStorage.setItem(THEME_KEY, id);
    } catch {
      /* private mode */
    }
  };
  setOrigin(origin?.x ?? innerWidth / 2, origin?.y ?? innerHeight / 2);
  runTransition('theme', apply);
}
