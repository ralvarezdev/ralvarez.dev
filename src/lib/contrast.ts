/**
 * Shared WCAG 2.x relative luminance, contrast ratio, sRGB hex mixing, and
 * palette-sheet parsing for both Astro build-time rendering and Node scripts.
 *
 * Pure TypeScript with zero DOM or Astro imports so Node runs it directly
 * with `--experimental-strip-types`.
 */

/** IEC 61966-2-1 / WCAG 2.1 sRGB linearization threshold. */
export const SRGB_THRESHOLD = 0.04045;

function expandHex(hex: string): string {
  const h = hex.replace("#", "").trim();
  if (h.length === 3 || h.length === 4) {
    return [...h.slice(0, 3)].map((c) => c + c).join("");
  }
  return h.slice(0, 6);
}

/** Relative luminance per WCAG 2.x for a 3- or 6-digit hex color. */
export function luminance(hex: string): number {
  const h = expandHex(hex);
  const [r = 0, g = 0, b = 0] = [0, 2, 4]
    .map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= SRGB_THRESHOLD ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio (1..21) between two hex colors per WCAG 2.x. */
export function contrast(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** `color-mix(in srgb, over pct%, under)` for two hex colors (pct in 0..1). */
export function mixHex(over: string, under: string, pct: number): string {
  const o = expandHex(over);
  const u = expandHex(under);
  const out = [0, 2, 4].map((i) => {
    const a = Number.parseInt(o.slice(i, i + 2), 16);
    const b = Number.parseInt(u.slice(i, i + 2), 16);
    return Math.round(a * pct + b * (1 - pct))
      .toString(16)
      .padStart(2, "0");
  });
  return `#${out.join("")}`;
}

export interface ColophonPalette {
  id: string;
  swatches: string[];
  fgBg: number;
  fgElevated: number;
  mutedBg: number;
  accentBg: number;
}

/** Parses `[data-theme='...']` blocks in `tokens.css` for the /colophon table. */
export function parseColophonPalettes(css: string): ColophonPalette[] {
  return [...css.matchAll(/(?::root\s*,\s*)?(\[data-theme=['"][\w-]+['"]\])\s*\{([^}]*)\}/g)].map(
    ([, selector = "", body = ""]) => {
      const id = selector.match(/data-theme=['"]([\w-]+)['"]/)?.[1] ?? "unnamed";
      const tokens: Record<string, string> = {};
      for (const [, key = "", raw = ""] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
        const value = raw.trim();
        if (value.startsWith("#")) tokens[key] = value;
      }
      const { bg, fg, accent } = tokens;
      const bgElev = tokens["bg-elev"];
      const fgMuted = tokens["fg-muted"];
      return {
        id,
        swatches: [bg, bgElev, fg, accent, tokens["accent-2"], tokens["accent-3"], tokens.success].filter(
          (v): v is string => Boolean(v),
        ),
        fgBg: fg && bg ? contrast(fg, bg) : 0,
        fgElevated: fg && bgElev ? contrast(fg, bgElev) : 0,
        mutedBg: fgMuted && bg ? contrast(fgMuted, bg) : 0,
        accentBg: accent && bg ? contrast(accent, bg) : 0,
      };
    },
  );
}
