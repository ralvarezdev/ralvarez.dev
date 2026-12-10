/**
 * Pane focus and the keyboard glue.
 *
 * keys.ts decides what a key means; this file knows the elements. It tracks
 * which pane is active (the one with the bright corners), shows the Ctrl-b
 * prefix badge and dispatches resolved actions to the handlers it is given.
 *
 * It listens on `document` so `:` works from a bare page, but acts only on
 * what keys.ts returns, and keys.ts returns null for anything that is not
 * unambiguously a session key. Tab is never looked at.
 */

import type { PaneIndex } from "./commands";
import { type KeyAction, type KeyState, resolveKey, type TargetKind } from "./keys";

export interface PaneHandlers {
  projectMove(delta: number): void;
  projectJump(to: "first" | "last"): void;
  projectOpen(): void;
  figureNudge(direction: -1 | 1): void;
  termScroll(delta: number): void;
  commandFocus(): void;
  commandLeave(): void;
  /** Recall history; returns false when there was nothing to recall. */
  history(direction: -1 | 1): boolean;
}

export interface PanesOptions {
  root: HTMLElement;
  /** The three pane containers, in order. */
  panes: readonly [HTMLElement, HTMLElement, HTMLElement];
  /** The element that takes focus for each pane (pane 2: the listbox itself). */
  targets: readonly [HTMLElement, HTMLElement, HTMLElement];
  command: HTMLInputElement;
  prefixBadge: HTMLElement;
  /** Live numbers keys.ts needs; read on every key press. */
  live(): Pick<KeyState, "historyLength" | "projectIndex" | "projectCount" | "termCanScrollUp" | "termCanScrollDown">;
  handlers: PaneHandlers;
}

export interface Panes {
  readonly active: PaneIndex;
  setActive(i: PaneIndex): void;
  focusPane(i: PaneIndex): void;
  destroy(): void;
}

const PREFIX_TIMEOUT_MS = 2000;

export function createPanes(opts: PanesOptions): Panes {
  const { root, panes, targets, command, prefixBadge, handlers } = opts;
  let active: PaneIndex = 2;
  let lastRight: 1 | 2 = 1;
  let prefix = false;
  let prefixTimer = 0;
  let sessionVisible = true;

  function setActive(i: PaneIndex): void {
    active = i;
    if (i > 0) lastRight = i as 1 | 2;
    panes.forEach((p, k) => p.classList.toggle("is-active", k === i));
  }

  function focusPane(i: PaneIndex): void {
    setActive(i);
    targets[i].focus();
  }

  function setPrefix(on: boolean): void {
    prefix = on;
    prefixBadge.hidden = !on;
    clearTimeout(prefixTimer);
    if (on) prefixTimer = window.setTimeout(() => setPrefix(false), PREFIX_TIMEOUT_MS);
  }

  function kindOf(el: EventTarget | null): TargetKind {
    if (!(el instanceof HTMLElement) || el === document.body || el === document.documentElement) return "body";
    if (!root.contains(el)) return "other";
    if (el === command) return "command";
    if (el.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return "field";
    if (el.closest('a[href], button, summary, [role="button"]')) return "interactive";
    return "pane";
  }

  function apply(action: KeyAction): void {
    switch (action.type) {
      case "prefix-toggle":
        return setPrefix(!prefix);
      case "prefix-cancel":
        return setPrefix(false);
      case "focus-pane":
        setPrefix(false);
        return focusPane(action.pane);
      case "command-focus":
        return handlers.commandFocus();
      case "command-leave":
        return handlers.commandLeave();
      case "history":
        handlers.history(action.direction);
        return;
      case "project-move":
        return handlers.projectMove(action.delta);
      case "project-jump":
        return handlers.projectJump(action.to);
      case "project-open":
        return handlers.projectOpen();
      case "figure-nudge":
        return handlers.figureNudge(action.direction);
      case "term-scroll":
        return handlers.termScroll(action.delta);
    }
  }

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.isComposing) return;
    const result = resolveKey(
      { key: e.key, ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey, shift: e.shiftKey },
      { ...opts.live(), target: kindOf(e.target), active, lastRight, prefix, sessionVisible },
    );
    if (!result) return;
    if (result.consume) e.preventDefault();
    apply(result.action);
  };

  panes.forEach((p, i) => {
    p.addEventListener("focusin", () => setActive(i as PaneIndex));
    p.addEventListener("pointerdown", (e) => {
      setActive(i as PaneIndex);
      // The list is the pane's one focus target; clicking its empty space should land there
      if (i === 2 && e.target instanceof Element && !e.target.closest("a")) targets[2].focus({ preventScroll: true });
    });
  });
  setActive(2);
  document.addEventListener("keydown", onKeyDown);
  const io = new IntersectionObserver(
    ([en]) => {
      sessionVisible = (en?.intersectionRatio ?? 0) >= 0.5;
    },
    { threshold: [0, 0.5, 1] },
  );
  io.observe(root);

  return {
    get active() {
      return active;
    },
    setActive,
    focusPane,
    destroy(): void {
      document.removeEventListener("keydown", onKeyDown);
      io.disconnect();
      clearTimeout(prefixTimer);
    },
  };
}
