/**
 * From a name to particles.
 *
 * The name is rasterised to an offscreen canvas in a heavy sans and sampled on
 * a grid. A distance transform over the cells gives every particle a depth in
 * the stroke (0 at the rim, 1 in the core), which drives which glyph it is, how
 * far it is pushed toward the viewer (a soft bevel, so the pointer tilt reads as
 * volume) and its colour. A second, dim layer of rim cells sits behind the name
 * as an extrusion, and a halo of dim dust thins out around it.
 *
 * Pure apart from the offscreen canvas: no page state is read here.
 */

import { clamp, hash } from "../../fx";
import { BODY_I, canvasOf, DUST_I, EDGE_I, glyph, RASTER_MASK_COLOR } from "./glyphs";

/** Sequence, in simulation seconds. Every phase is a pure function of t. */
export const TIMELINE = {
  scanStart: 0.35,
  scanDur: 1.5,
  lockEnd: 3.2,
  typeStart: 3.0,
  typeCps: 40,
  /** The one good static frame (reduced motion). */
  rest: 12,
} as const;

export const SCAN_END = TIMELINE.scanStart + TIMELINE.scanDur;

export type ParticleKind = 0 | 1 | 2;
/** 0 extrusion behind the name, 1 halo dust, 2 the name itself. */
export const KIND = { back: 0, dust: 1, front: 2 } as const;

export interface Layout {
  lines: string[];
  fs: number;
  rw: number;
  rh: number;
  ascent: number;
  pitch: number;
  padY: number;
  /** Height of the zone that holds the name, in CSS pixels. */
  zoneH: number;
  font: string;
}

export interface Particles {
  n: number;
  /** Particle grid pitch in CSS pixels (the sprite size). */
  grid: number;
  fs: number;
  rw: number;
  rh: number;
  left0: number;
  y0: number;
  cx: number;
  cy: number;
  hx: Float32Array;
  hy: Float32Array;
  hz: Float32Array;
  ph: Float32Array;
  tApp: Float32Array;
  tLock: Float32Array;
  kind: Uint8Array;
  col0: Uint8Array;
  ch0: Uint8Array;
  ba: Float32Array;
}

export interface LayoutOptions {
  /** Sits inside a page: always stacked, a modest width, no height budget. */
  compact: boolean;
  /** Viewport height, for the share of it the name may use. */
  viewH: number;
}

/**
 * Where the name goes and how big it is. Stacked (one word per line) unless the
 * stage is very wide, because one line at 70% of the width leaves the name small
 * and the page empty.
 */
export function layoutName(name: string, W: number, font: string, opts: LayoutOptions): Layout {
  const text = name.toUpperCase();
  const stacked = opts.compact || W < 760 || W / opts.viewH < 2.1;
  const lines = stacked ? text.split(" ") : [text];
  const m = canvasOf(1, 1).getContext("2d");
  if (!m) throw new Error("signal: 2D canvas is unavailable");
  m.font = `900 100px ${font}`;
  m.letterSpacing = "7px";
  const w100 = Math.max(...lines.map((l) => m.measureText(l).width));
  let target = opts.compact
    ? Math.min(W * 0.95, 440)
    : !stacked
      ? Math.min(W * 0.82, 1700)
      : W < 760
        ? Math.min(W * 0.9, 560)
        : Math.min(W * 0.56, 880);

  // The accented line's real ink ascent, so an accent never clips at the top.
  const metrics = (f: number) => {
    m.font = `900 ${f}px ${font}`;
    m.letterSpacing = `${f * 0.07}px`;
    const ascent = Math.ceil(Math.max(...lines.map((l) => m.measureText(l).actualBoundingBoxAscent)));
    const pitch = ascent + f * (W < 760 ? 0.2 : 0.14);
    return { ascent, pitch, block: ascent + (lines.length - 1) * pitch };
  };
  let fs = (100 * target) / w100;
  let M = metrics(fs);
  // Leave room under the name for the tagline.
  const maxBlock = opts.compact || W < 760 ? Infinity : opts.viewH * 0.44;
  if (M.block > maxBlock) {
    const k = maxBlock / M.block;
    fs *= k;
    target *= k;
    M = metrics(fs);
  }
  const padY = opts.compact ? 16 : Math.max(26, fs * 0.32);
  return {
    lines,
    fs,
    rw: Math.ceil(target + fs * 0.25),
    rh: Math.ceil(M.block + 4),
    ascent: M.ascent,
    pitch: M.pitch,
    padY,
    zoneH: Math.round(M.block + 2 * padY),
    font: m.font,
  };
}

/**
 * `left0`/`y0` are where the name's box sits inside the stage (CSS px). `density`
 * scales the number of particles (1 is the design value).
 */
export function buildParticles(
  l: Layout,
  W: number,
  H: number,
  left0: number,
  y0: number,
  density: number,
  compact = false,
): Particles {
  const { fs, rw, rh } = l;
  const rc = canvasOf(rw, rh);
  const rx = rc.getContext("2d", { willReadFrequently: true });
  if (!rx) throw new Error("signal: 2D canvas is unavailable");
  rx.font = l.font;
  rx.letterSpacing = `${fs * 0.07}px`;
  rx.textAlign = "center";
  rx.textBaseline = "alphabetic";
  // Alpha-sampling raster mask: opaque mask ink guarantees a heavy silhouette.
  rx.fillStyle = RASTER_MASK_COLOR;
  // Fill AND stroke: a font without a real 900 weight renders thin, which would
  // starve the interior of particles. The stroke guarantees a heavy silhouette.
  rx.strokeStyle = RASTER_MASK_COLOR;
  rx.lineJoin = "round";
  rx.lineWidth = fs * 0.05;
  l.lines.forEach((line, i) => {
    rx.fillText(line, rw / 2, l.ascent + i * l.pitch + 2);
    rx.strokeText(line, rw / 2, l.ascent + i * l.pitch + 2);
  });
  const px = rx.getImageData(0, 0, rw, rh).data;

  // Cell coverage = mean alpha over the cell. Averaging (not point-sampling the
  // cell centre) is what keeps the thin accent strokes on a tilde or acute.
  const step = clamp(Math.sqrt(rw * rh) / 80, 3.0, 6.5) / density;
  const grid = step * 1.55;
  const nx = Math.floor(rw / step);
  const ny = Math.floor(rh / step);
  const sx0 = (rw - nx * step) / 2;
  const sy0 = (rh - ny * step) / 2;
  const cov = new Float32Array(nx * ny);
  for (let y = 0; y < rh; y++) {
    const j = Math.floor((y - sy0) / step);
    if (j < 0 || j >= ny) continue;
    for (let x = 0; x < rw; x++) {
      const i = Math.floor((x - sx0) / step);
      if (i < 0 || i >= nx) continue;
      cov[j * nx + i]! += px[(y * rw + x) * 4 + 3]! / 255;
    }
  }
  const area = step * step;
  for (let k = 0; k < cov.length; k++) cov[k] = Math.min(1, cov[k]! / area);
  const C = (i: number, j: number): number => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : cov[j * nx + i]!);
  const filled = (i: number, j: number): boolean => C(i, j) >= 0.4;

  // Chamfer distance transform: how deep inside the stroke each cell is.
  const d = new Float32Array(nx * ny);
  const D = (i: number, j: number): number => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : d[j * nx + i]!);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      d[j * nx + i] = filled(i, j)
        ? Math.min(1e3, D(i - 1, j) + 1, D(i, j - 1) + 1, D(i - 1, j - 1) + 1.414, D(i + 1, j - 1) + 1.414)
        : 0;
    }
  }
  for (let j = ny - 1; j >= 0; j--) {
    for (let i = nx - 1; i >= 0; i--) {
      if (filled(i, j)) {
        d[j * nx + i] = Math.min(
          d[j * nx + i]!,
          D(i + 1, j) + 1,
          D(i, j + 1) + 1,
          D(i + 1, j + 1) + 1.414,
          D(i - 1, j + 1) + 1.414,
        );
      }
    }
  }

  interface Rec {
    x: number;
    y: number;
    z: number;
    ch: number;
    col: number;
    a: number;
    k: ParticleKind;
    id: number;
  }
  const front: Rec[] = [];
  const back: Rec[] = [];
  const dust: Rec[] = [];
  const bevel = fs * 0.3;
  const appear = (x: number): number => TIMELINE.scanStart + clamp((x - left0) / rw, 0, 1) * TIMELINE.scanDur;
  const hash3 = ["#", "@", "%"];

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      if (!filled(i, j)) continue;
      const id = j * nx + i;
      const dd = d[id]!;
      const x = left0 + sx0 + (i + 0.5) * step;
      const y = y0 + sy0 + (j + 0.5) * step;
      const h = clamp((dd - 0.5) / 2.5, 0, 1);
      const edge = dd < 1.5;
      const r = hash(id, 11);
      let ch: number;
      let col: number;
      let a: number;
      if (edge) {
        // Sobel gradient -> outline tangent -> one of - \ | /
        const gx =
          C(i + 1, j - 1) + 2 * C(i + 1, j) + C(i + 1, j + 1) - (C(i - 1, j - 1) + 2 * C(i - 1, j) + C(i - 1, j + 1));
        const gy =
          C(i - 1, j + 1) + 2 * C(i, j + 1) + C(i + 1, j + 1) - (C(i - 1, j - 1) + 2 * C(i, j - 1) + C(i + 1, j - 1));
        let a2 = Math.atan2(gx, -gy);
        if (a2 < 0) a2 += Math.PI;
        const q =
          a2 < Math.PI / 8 || a2 > (7 * Math.PI) / 8 ? 0 : a2 < (3 * Math.PI) / 8 ? 1 : a2 < (5 * Math.PI) / 8 ? 2 : 3;
        ch = EDGE_I[q]!;
        col = 3;
        a = 1;
      } else {
        ch = BODY_I[(r * BODY_I.length) | 0]!;
        if (h > 0.85 && r > 0.35) ch = glyph(hash3[((r * 7) | 0) % 3]!);
        // Accent at the top of the block blending into accent-2 at the bottom
        // (dithered, since a sprite is one flat colour): one neon gradient.
        const bias = clamp(((j + 0.5) / ny) * 1.25 - 0.1, 0, 1);
        col = r > 0.94 ? 2 : hash(id, 17) < bias ? 1 : 0;
        a = 1 - 0.18 * h;
      }
      front.push({ x, y, z: h * bevel - bevel * 0.3, ch, col, a, k: KIND.front, id });
      if (edge && hash(id, 5) > 0.5) {
        back.push({ x, y, z: -fs * 0.3, ch: glyph("+"), col: 1, a: 0.22, k: KIND.back, id: id + 7919 });
      }
    }
  }

  // Dust: a halo of dim glyphs that thins out with distance from the name, so
  // the space around it is alive rather than empty.
  const want = Math.round(front.length * 0.38);
  const rX = Math.max(fs * 1.1, W * 0.11);
  const rY = fs * 0.7;
  const bx0 = left0;
  const bx1 = left0 + rw;
  const by0 = y0;
  const by1 = y0 + rh;
  for (let n = 0, tries = 0; n < want && tries < want * 14; tries++) {
    const x = hash(tries, 3) * W;
    const y = by0 - rY * 1.7 + hash(tries, 4) * (rh + rY * 1.7 + fs * 0.12);
    if (y < 10 || y > H - 10) continue;
    const dx = Math.max(0, bx0 - x, x - bx1);
    const dy = Math.max(0, by0 - y, y - by1);
    const pr = Math.exp(-((dx / rX) ** 2) - (dy / rY) ** 2);
    if (hash(tries, 9) > pr) continue;
    if (filled(Math.floor((x - left0 - sx0) / step), Math.floor((y - y0 - sy0) / step))) continue;
    n++;
    dust.push({
      x,
      y,
      z: (hash(tries, 5) - 0.5) * fs * 0.9,
      ch: DUST_I[(hash(tries, 6) * DUST_I.length) | 0]!,
      col: [1, 2, 2, 0][(hash(tries, 7) * 4) | 0]!,
      a: (0.08 + hash(tries, 8) * 0.12) * (0.3 + 0.7 * pr),
      k: KIND.dust,
      id: tries + 50000,
    });
  }

  // Draw order: back extrusion, dust, then the name on top.
  const all = [...back, ...dust, ...front];
  const n = all.length;
  const P: Particles = {
    n,
    grid,
    fs,
    rw,
    rh,
    left0,
    y0,
    cx: compact ? left0 + rw / 2 : W / 2,
    cy: y0 + rh / 2,
    hx: new Float32Array(n),
    hy: new Float32Array(n),
    hz: new Float32Array(n),
    ph: new Float32Array(n),
    tApp: new Float32Array(n),
    tLock: new Float32Array(n),
    kind: new Uint8Array(n),
    col0: new Uint8Array(n),
    ch0: new Uint8Array(n),
    ba: new Float32Array(n),
  };
  all.forEach((p, i) => {
    P.hx[i] = p.x;
    P.hy[i] = p.y;
    P.hz[i] = p.z;
    P.ph[i] = hash(p.id, 99) * 6.2832;
    P.kind[i] = p.k;
    P.col0[i] = p.col;
    P.ch0[i] = p.ch;
    P.ba[i] = p.a;
    P.tApp[i] = appear(p.x) + (p.k === KIND.dust ? hash(p.id, 2) * 0.5 : 0);
    P.tLock[i] =
      p.k === KIND.front ? P.tApp[i]! + 0.35 + hash(p.id, 1) * 0.9 : p.k === KIND.back ? P.tApp[i]! + 0.6 : 1e9;
  });
  return P;
}
