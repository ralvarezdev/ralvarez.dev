/**
 * The Signal's glyph vocabulary and its pre-tinted sprite atlas.
 *
 * Rim cells use a line character oriented along the outline (EDGE), the body
 * uses binary and dense symbols (BODY), and the decode scramble and the halo
 * dust add braille and block characters (NOISE). One sprite per (colour, glyph):
 * drawing a sprite is far cheaper than thousands of fillText calls per frame.
 */

export const EDGE = ["-", "\\", "|", "/"];
export const BODY = ["0", "1", "#", "@", "%", "1", "0", "8", "=", "#", "@", "0"];
export const NOISE = [
  "░",
  "▒",
  "▓",
  "█",
  "⠿",
  "⣿",
  "⡇",
  "⢸",
  "▌",
  "▐",
  "_",
  "-",
  "=",
  "+",
  "*",
  "#",
  "/",
  "\\",
  "|",
  "[",
  "]",
  "<",
  ">",
  "0",
  "1",
  "?",
  "!",
  ";",
  ":",
];

export const CHARS = [...new Set([...EDGE, ...BODY, ...NOISE, "·"])];
export const NCH = CHARS.length;
const CI = Object.fromEntries(CHARS.map((c, i) => [c, i])) as Record<string, number>;

/** Index of a glyph in the atlas. */
export const glyph = (c: string): number => CI[c] ?? 0;

export const EDGE_I = EDGE.map(glyph);
export const BODY_I = BODY.map(glyph);
export const NOISE_I = NOISE.map(glyph);
// Solid blocks are fine inside the decode scramble, but scattered across the
// page they read as dirt rather than signal, so the halo dust skips them.
export const DUST_I = NOISE.filter((c) => !"░▒▓█▌▐⠿⣿".includes(c)).map(glyph);

/** Palette slots a particle can use: accent, accent-2, accent-3, fg. */
export const SLOTS = 4;

const canvasOf = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
};

/** Opaque offscreen alpha-mask ink (never rendered as a visible theme color). */
export const RASTER_MASK_COLOR = "#fff";

/** Single offscreen sprite-sheet atlas (columns = glyphs, rows = colour slots). */
export function buildSpriteAtlas(size: number, colours: readonly string[], mono: string): HTMLCanvasElement {
  const atlas = canvasOf(size * NCH, size * SLOTS);
  const x = atlas.getContext("2d");
  if (!x) return atlas;
  x.font = `700 ${size * 0.95}px ${mono}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  for (let c = 0; c < SLOTS; c++) {
    // Canvas mask fallback when palette colour is unavailable (white alpha stamp).
    x.fillStyle = colours[c] ?? RASTER_MASK_COLOR;
    const cy = c * size + size / 2 + size * 0.04;
    for (let k = 0; k < NCH; k++) {
      x.fillText(CHARS[k] ?? "·", k * size + size / 2, cy);
    }
  }
  return atlas;
}

export { canvasOf };
