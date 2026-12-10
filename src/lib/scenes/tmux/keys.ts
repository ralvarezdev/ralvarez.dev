/**
 * The key map, as a pure function.
 *
 * `resolveKey` takes a description of the key and of where focus is, and
 * returns what the session should do, or null to leave the key alone. Nothing
 * here touches the DOM, so the rules that decide whether a key is swallowed are
 * testable from node.
 *
 * The rules that matter most are about NOT acting:
 *   - Tab is never handled. The panes are ordinary tab stops, so Tab walks
 *     through them and on to the rest of the page: there is no focus trap.
 *   - Inside the command line and inside any other field, only the command
 *     line's own keys (Esc, history arrows) are handled; everything else types.
 *   - A visitor scrolling with the keyboard keeps their keys. Arrow keys, space
 *     and page keys are only taken while a pane has focus AND the key would do
 *     something there (a list that can move, a terminal that can scroll). At
 *     the end of a list or log the key falls through and scrolls the page.
 *   - A key with Ctrl, Alt or Meta is left alone, except the Ctrl-b prefix, and
 *     that only while focus is inside the session.
 *   - After the prefix, an unrecognised key is not swallowed.
 */

import type { PaneIndex } from "./commands";

export interface KeyInput {
  key: string;
  ctrl: boolean;
  alt: boolean;
  meta: boolean;
  shift: boolean;
}

/**
 * Where focus is.
 *   command      the session's command line
 *   field        any other input, select, textarea or editable element
 *   interactive  a link or button (its own Enter and arrow behaviour stays native)
 *   pane         a pane or the project list
 *   body         nothing in particular is focused (the page itself)
 *   other        something outside the session
 */
export type TargetKind = "command" | "field" | "interactive" | "pane" | "body" | "other";

export interface KeyState {
  target: TargetKind;
  /** The active pane (the one with the bright corners). */
  active: PaneIndex;
  /** Which right-hand pane `Ctrl-b →` returns to. */
  lastRight: 1 | 2;
  /** The Ctrl-b prefix was pressed and is waiting for its second key. */
  prefix: boolean;
  /** Entries in the command history. */
  historyLength: number;
  /** Project list: selected index and size, to know whether a move would do anything. */
  projectIndex: number;
  projectCount: number;
  /** Whether pane 0's log has room to scroll in each direction. */
  termCanScrollUp: boolean;
  termCanScrollDown: boolean;
  /** The session is mostly on screen, so bare keys with nothing focused may drive it. */
  sessionVisible: boolean;
}

export type KeyAction =
  | { type: "prefix-toggle" }
  | { type: "prefix-cancel" }
  | { type: "focus-pane"; pane: PaneIndex }
  | { type: "command-focus" }
  | { type: "command-leave" }
  | { type: "history"; direction: -1 | 1 }
  | { type: "project-move"; delta: number }
  | { type: "project-jump"; to: "first" | "last" }
  | { type: "project-open" }
  | { type: "figure-nudge"; direction: -1 | 1 }
  | { type: "term-scroll"; delta: number };

export interface KeyResult {
  action: KeyAction;
  /** Call preventDefault: the key was ours. False means the key is only observed. */
  consume: boolean;
}

/** Pane layout is one tall pane on the left, two stacked on the right. */
const NEIGHBOUR: Readonly<Record<string, Partial<Record<PaneIndex, PaneIndex | "right">>>> = {
  ArrowLeft: { 1: 0, 2: 0 },
  ArrowRight: { 0: "right" },
  ArrowUp: { 2: 1 },
  ArrowDown: { 1: 2 },
};

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph", "CapsLock"]);
const TERM_STEP = 40;

const consume = (action: KeyAction): KeyResult => ({ action, consume: true });

export function resolveKey(k: KeyInput, s: KeyState): KeyResult | null {
  const bare = !k.ctrl && !k.alt && !k.meta;
  const insideSession = s.target !== "other" && s.target !== "body";

  if (s.target === "command") {
    if (k.key === "Escape") return consume({ type: "command-leave" });
    if (bare && !k.shift && (k.key === "ArrowUp" || k.key === "ArrowDown") && s.historyLength > 0) {
      return consume({ type: "history", direction: k.key === "ArrowUp" ? -1 : 1 });
    }
    return null;
  }
  if (s.target === "field") return null;

  // The prefix: only while focus is inside the session, never with Shift or Alt.
  if (k.ctrl && !k.alt && !k.meta && !k.shift && k.key.toLowerCase() === "b" && insideSession) {
    return consume({ type: "prefix-toggle" });
  }

  if (s.prefix) {
    if (MODIFIER_KEYS.has(k.key)) return null; // still waiting for the real key
    if (!bare) return { action: { type: "prefix-cancel" }, consume: false };
    if (k.key === "Escape") return consume({ type: "prefix-cancel" });
    if (k.key === "o") return consume({ type: "focus-pane", pane: ((s.active + 1) % 3) as PaneIndex });
    if (/^[0-2]$/.test(k.key)) return consume({ type: "focus-pane", pane: Number(k.key) as PaneIndex });
    const to = NEIGHBOUR[k.key]?.[s.active];
    if (to !== undefined) return consume({ type: "focus-pane", pane: to === "right" ? s.lastRight : to });
    if (k.key in NEIGHBOUR) return consume({ type: "prefix-cancel" }); // an edge: nothing to move to
    return { action: { type: "prefix-cancel" }, consume: false };
  }

  if (!bare) return null;

  // `:` opens the command line from the session, or from a bare page.
  if (k.key === ":" && (insideSession || s.target === "body")) return consume({ type: "command-focus" });

  // Bare keys with focus elsewhere on the page are not ours.
  if (s.target === "other") return null;
  // Links and buttons keep their own keys.
  if (s.target === "interactive") return null;
  // Nothing focused: only the letter keys, which are not scroll keys, and only
  // while the session is on screen. Arrows and space stay with the page.
  const bodyOnly = s.target === "body";
  if (bodyOnly && !s.sessionVisible) return null;
  const arrows = !bodyOnly;

  const down = k.key === "j" || (arrows && k.key === "ArrowDown");
  const up = k.key === "k" || (arrows && k.key === "ArrowUp");

  if (s.active === 2) {
    const last = s.projectCount - 1;
    if (down && s.projectIndex < last) return consume({ type: "project-move", delta: 1 });
    if (up && s.projectIndex > 0) return consume({ type: "project-move", delta: -1 });
    if (k.key === "g" && s.projectIndex !== 0) return consume({ type: "project-jump", to: "first" });
    if (k.key === "G" && s.projectIndex !== last) return consume({ type: "project-jump", to: "last" });
    if (k.key === "Enter" && !bodyOnly) return consume({ type: "project-open" });
    return null;
  }
  if (s.active === 1 && arrows) {
    if (k.key === "ArrowLeft" || k.key === "h") return consume({ type: "figure-nudge", direction: -1 });
    if (k.key === "ArrowRight" || k.key === "l") return consume({ type: "figure-nudge", direction: 1 });
    return null;
  }
  if (s.active === 0) {
    if (down && s.termCanScrollDown) return consume({ type: "term-scroll", delta: TERM_STEP });
    if (up && s.termCanScrollUp) return consume({ type: "term-scroll", delta: -TERM_STEP });
  }
  return null;
}
