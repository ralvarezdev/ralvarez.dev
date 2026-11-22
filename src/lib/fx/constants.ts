/**
 * Names the fx kit shares between TypeScript, the inline FxHead guard and
 * (by value) the CSS. Changing one here without the CSS is the failure this
 * file exists to make visible: the CSS selectors that key off these names are
 * listed next to each.
 */

/** localStorage keys. `theme` is the same key Base.astro and ThemePicker use. */
export const STORE = {
  theme: 'theme',
  font: 'font',
  routeEffect: 'fx-vt',
  speed: 'fx-speed',
  reduce: 'fx-reduce',
  /** The bus scene's chosen view: '3d' or 'ascii'. */
  busView: 'fx-bus-view',
  /** sessionStorage: pages opened in this tab, for the direction rule. */
  visited: 'fx-visited',
  /** The boot sequence has played in this browser; repeat visits skip it. */
  booted: 'fx-booted',
} as const;

/** sessionStorage flags: the headline decode plays once per tab session. */
export const SESSION = {
  name: 'fx-name',
} as const;

/** Attributes on <html> that fx.css and fx-transitions.css select on. */
export const ATTR = {
  reduce: 'data-fx-reduce',
  routeEffect: 'data-fx-vt',
  direction: 'data-fx-dir',
  /** On <html> while a first-visit sequence is still due; hides the headline until it plays. */
  intro: 'data-fx-intro',
} as const;

/** `dataset` key for the in-flight same-document transition (data-fx-run). */
export const RUN_DATASET_KEY = 'fxRun';

/** Marks the headline that decodes in on the first visit of a session. */
export const DECODE_ATTR = 'data-fx-decode';

/** Marks elements revealed by the scan sweep. */
export const REVEAL_ATTR = 'data-fx-reveal';

/** Dispatch on window to hide and replay every reveal. */
export const EVENT_REPLAY = 'fx:replay';

/** Fired on document after `setTheme` applies a palette; `detail` is the theme id. */
export const EVENT_THEME = 'fx:theme';

/** Bounds of the --fx-speed duration multiplier. */
export const SPEED_MIN = 0.25;
export const SPEED_MAX = 3;
export const SPEED_DEFAULT = 1;

export function clampSpeed(v: number): number {
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, v));
}

/** Cross-document route transition styles, in the order the picker lists them. */
export const ROUTE_EFFECTS = ['auto', 'wipe', 'tear', 'fade', 'none'] as const;
export type RouteEffect = (typeof ROUTE_EFFECTS)[number];
export const DEFAULT_ROUTE_EFFECT: RouteEffect = 'auto';

export function isRouteEffect(v: unknown): v is RouteEffect {
  return typeof v === 'string' && (ROUTE_EFFECTS as readonly string[]).includes(v);
}
