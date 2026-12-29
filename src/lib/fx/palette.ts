/**
 * Reading the active palette from the design tokens.
 *
 * Canvas cannot use var(), so scenes read the resolved colours with
 * getComputedStyle and re-read when the theme changes. Colour therefore stays
 * defined in exactly one place, src/styles/tokens.css; a scene that hardcoded a
 * hex would be a second copy of the palette, and that is how Nord and
 * Monochrome once shipped invalid values while the audit reported them fine.
 */

export const PALETTE_TOKENS = [
  "bg",
  "bg-elev",
  "bg-elev2",
  "border",
  "control-border",
  "fg",
  "fg-muted",
  "fg-faint",
  "accent",
  "accent-2",
  "accent-3",
  "success",
  "warn",
  "danger",
] as const;

export type TokenName = (typeof PALETTE_TOKENS)[number];
export type Palette = Record<TokenName, string>;

/** Monochrome fallback values matching :root in tokens.css when computed styles are empty. */
const FALLBACK_PALETTE: Palette = {
  bg: "#020204",
  "bg-elev": "#08080e",
  "bg-elev2": "#111118",
  border: "#1c1c26",
  "control-border": "#9a9ab0",
  fg: "#e8e8f0",
  "fg-muted": "#9a9ab0",
  "fg-faint": "#606070",
  accent: "#ffffff",
  "accent-2": "#c4c4d4",
  "accent-3": "#7dcfff",
  success: "#9ece6a",
  warn: "#e0af68",
  danger: "#f7768e",
};

export function readPalette(el: Element = document.documentElement): Palette {
  const cs = getComputedStyle(el);
  const out: Palette = { ...FALLBACK_PALETTE };
  for (const name of PALETTE_TOKENS) {
    const val = cs.getPropertyValue(`--${name}`).trim();
    if (val) out[name] = val;
  }
  return out;
}

export function fontMono(el: Element = document.documentElement): string {
  return getComputedStyle(el).getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";
}

/** Calls `cb` whenever <html data-theme> changes. Returns an unsubscribe function. */
export function onThemeChange(cb: () => void): () => void {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

export type RGB = readonly [number, number, number];

const GREY: RGB = [128, 128, 128];
const parsed = new Map<string, RGB>();

/**
 * `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` or `rgb()/rgba()` -> [r, g, b] in 0..255.
 * Tokens are hex, so every palette parses; anything unparseable yields mid grey
 * rather than throwing, so one bad value cannot blank a scene. Results are
 * cached: scenes call this per frame.
 */
export function parseColor(input: string): RGB {
  const hit = parsed.get(input);
  if (hit) return hit;
  const s = input.trim();
  let out: RGB = GREY;
  if (s.startsWith("#")) {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length === 6 || h.length === 8) {
      const n = Number.parseInt(h.slice(0, 6), 16);
      if (Number.isFinite(n)) out = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  } else {
    const m = s.match(/[\d.]+/g);
    if (m && m.length >= 3) out = [Number(m[0]), Number(m[1]), Number(m[2])];
  }
  parsed.set(input, out);
  return out;
}

/** Linear mix in sRGB: `t` = 0 gives `a`, `t` = 1 gives `b`. */
export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** An `rgba()` string from a parsed colour. */
export function rgbaOf(c: RGB, alpha = 1): string {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
}

/** A colour string plus an alpha -> an rgba() string. */
export function rgba(color: string, alpha: number): string {
  return rgbaOf(parseColor(color), alpha);
}

/** Mix two colour strings, returning `#rrggbb`. A colour BETWEEN two tokens still follows the theme. */
export function mixColor(a: string, b: string, t: number): string {
  const c = mixRgb(parseColor(a), parseColor(b), t);
  const h = (v: number): string =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${h(c[0])}${h(c[1])}${h(c[2])}`;
}
