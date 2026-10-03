/**
 * A software 3D renderer that draws into a grid of characters.
 *
 * The figure is a schematic of hexagonal architecture: a hexagonal prism of
 * "adapters" around a lit icosahedron, the "core", joined by six "ports".
 * It is illustrative geometry, not data, and the pane that shows it says so.
 *
 * How it reads as a solid rather than a wireframe:
 *   - the core is rasterised per cell with a z-buffer and lit per pixel (two
 *     lights, a Blinn specular and ambient). Each pixel's normal is the face
 *     normal blended with the interpolated vertex normal, so the 20 facets stay
 *     distinct but carry a soft gradient instead of one flat tone;
 *   - brightness picks a character from a 10-step ramp with a 4x4 ordered
 *     dither, so a face reads as texture;
 *   - the prism is "glass": front faces are a sparse stipple (denser where the
 *     key light hits) so the core shows through, edges are drawn on top with
 *     slope-aware characters, hidden edges are dim and are occluded by the core;
 *   - small packets travel along the ports so they read as links between the
 *     adapters and the core.
 *
 * Projection comes from the shared camera in src/lib/fx. The grid, the
 * geometry and the shading are pure: no DOM, so a frame can be rendered and
 * printed from node.
 */

import { clamp, createCamera, newProjected, project, type Camera, type Projected, type Vec3 } from '../../fx';

/** Colour classes. The component's CSS maps each to a token; JS never sees colour. */
export const CLS = {
  none: 0,
  coreDark: 1,
  coreMid: 2,
  coreLight: 3,
  coreSpec: 4,
  rimDim: 5,
  rim: 6,
  edgeFront: 7,
  edgeBack: 8,
  glass: 9,
  port: 10,
  node: 11,
  packet: 12,
  seam: 13,
} as const;

/** A character grid with a depth buffer, in the units the projection uses (px). */
export interface Grid {
  readonly cols: number;
  readonly rows: number;
  /** Cell size in CSS px. Cells are taller than wide, which the raster accounts for. */
  readonly cw: number;
  readonly lh: number;
  readonly depth: Float32Array;
  readonly ch: Uint16Array;
  readonly cls: Uint8Array;
}

export function createGrid(cols: number, rows: number, cw: number, lh: number): Grid {
  const n = cols * rows;
  return { cols, rows, cw, lh, depth: new Float32Array(n), ch: new Uint16Array(n), cls: new Uint8Array(n) };
}

/** How many whole cells fit in a box. */
export function gridSize(width: number, height: number, cw: number, lh: number): { cols: number; rows: number } {
  return {
    cols: clamp(Math.floor(width / cw), 16, 220),
    rows: clamp(Math.floor(height / lh), 8, 90),
  };
}

export interface FigureView {
  /** Shell yaw, radians. The camera orbits by this. */
  yaw: number;
  pitch: number;
  /** Core yaw relative to the world; set against `yaw` so the two layers read as separate. */
  coreYaw: number;
  /** Seconds, for the ports' packets. */
  t: number;
}

export interface Figure {
  draw(grid: Grid, view: FigureView): void;
}

// ── geometry (world units) ──────────────────────────────────────────────────
const SHELL_R = 2.0;
const SHELL_H = 1.5;
const CORE_R = 1.4;
const CAMERA_DIST = 8.5;
const APOTHEM = SHELL_R * Math.cos(Math.PI / 6);

/** Darkest to brightest. No blank: a dark pixel of the core is still part of the core. */
const RAMP = '.,:-=+*#%@';
/** How much of the sphere's normal leaks into each facet: 0 is faceted, 1 is nearly smooth. */
const SOFT = 0.3;
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;

/** Lights in view space (+z toward the viewer): a cool key upper-left, a hot rim lower-right. */
const unit = (v: Vec3): Vec3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
const KEY = unit([-0.5, 0.6, 0.62]);
const RIM = unit([0.85, -0.3, 0.25]);
const HALF = unit([KEY[0], KEY[1], KEY[2] + 1]);
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const code = (s: string): number => s.charCodeAt(0);

// ── the shapes ──────────────────────────────────────────────────────────────

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_V: Vec3[] = (
  [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ] as Vec3[]
).map((v) => unit(v));
const ICO_F: ReadonlyArray<readonly [number, number, number]> = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];
/** Unique edges of the icosahedron, as vertex index pairs. */
const ICO_E: ReadonlyArray<readonly [number, number]> = (() => {
  const seen = new Set<string>();
  const out: Array<[number, number]> = [];
  for (const f of ICO_F) {
    for (let k = 0; k < 3; k++) {
      const a = f[k]!;
      const b = f[(k + 1) % 3]!;
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([a, b]);
      }
    }
  }
  return out;
})();

/** Prism vertices: 0..5 the top ring, 6..11 the bottom ring. */
const HEX_V: Vec3[] = [];
for (const y of [SHELL_H, -SHELL_H]) {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    HEX_V.push([SHELL_R * Math.cos(a), y, SHELL_R * Math.sin(a)]);
  }
}

/** Side faces 0..5, then the top cap (6) and bottom cap (7). */
const HEX_FACE_N: Vec3[] = [];
for (let i = 0; i < 6; i++) {
  const a = (i * Math.PI) / 3 + Math.PI / 6;
  HEX_FACE_N.push([Math.cos(a), 0, Math.sin(a)]);
}
HEX_FACE_N.push([0, 1, 0], [0, -1, 0]);
const FACE_TOP = 6;
const FACE_BOTTOM = 7;

interface HexEdge {
  a: number;
  b: number;
  /** The two faces that meet at the edge; the edge is "front" if either faces the camera. */
  f1: number;
  f2: number;
}
const HEX_E: HexEdge[] = [];
for (let i = 0; i < 6; i++) {
  const j = (i + 1) % 6;
  HEX_E.push({ a: i, b: j, f1: i, f2: FACE_TOP });
  HEX_E.push({ a: 6 + i, b: 6 + j, f1: i, f2: FACE_BOTTOM });
  HEX_E.push({ a: i, b: 6 + i, f1: i, f2: (i + 5) % 6 });
}

/** Port directions: from the core to the middle of each side face. */
const PORT_DIR: Vec3[] = HEX_FACE_N.slice(0, 6);

// ── small vector helpers (allocation-free where it matters) ─────────────────

/** Rotation about Y, same convention as the camera's yaw. */
function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

/** The camera's view rotation (yaw, then pitch) applied to a direction or an offset. */
function viewRot(cam: Camera, v: Vec3): Vec3 {
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

// ── the rasteriser ──────────────────────────────────────────────────────────

type PixelFn = (i: number, j: number, idx: number, w0: number, w1: number, w2: number, depth: number) => void;

/** Calls `fn` for every cell centre inside the triangle, with barycentrics and depth. */
function fillTriangle(g: Grid, a: Projected, b: Projected, c: Projected, fn: PixelFn): void {
  const { cols, rows, cw, lh } = g;
  const i0 = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x) / cw));
  const i1 = Math.min(cols - 1, Math.floor(Math.max(a.x, b.x, c.x) / cw));
  const j0 = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y) / lh));
  const j1 = Math.min(rows - 1, Math.floor(Math.max(a.y, b.y, c.y) / lh));
  const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  if (Math.abs(area) < 1e-6) return;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const px = (i + 0.5) * cw;
      const py = (j + 0.5) * lh;
      const w0 = ((b.x - px) * (c.y - py) - (b.y - py) * (c.x - px)) / area;
      const w1 = ((c.x - px) * (a.y - py) - (c.y - py) * (a.x - px)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      fn(i, j, j * cols + i, w0, w1, w2, w0 * a.depth + w1 * b.depth + w2 * c.depth);
    }
  }
}

/** The line character for a segment, from its slope in pixel space (cells are not square). */
function slopeChar(dx: number, dy: number): number {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ay < ax * 0.38) return code('-');
  if (ay > ax * 2.6) return code('|');
  return dx * dy > 0 ? code('\\') : code('/');
}

/**
 * Draws a depth-tested segment. `ch` forces a character (otherwise it follows
 * the slope). `bias` is subtracted from depth so an edge wins over the surface
 * it lies on.
 */
function drawLine(g: Grid, a: Projected, b: Projected, cls: number, bias: number, ch?: number): void {
  const ax = a.x / g.cw;
  const ay = a.y / g.lh;
  const bx = b.x / g.cw;
  const by = b.y / g.lh;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
  const c = ch ?? slopeChar(b.x - a.x, b.y - a.y);
  for (let k = 0; k <= n; k++) {
    const f = k / n;
    const i = Math.floor(ax + (bx - ax) * f);
    const j = Math.floor(ay + (by - ay) * f);
    if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) continue;
    const idx = j * g.cols + i;
    const d = a.depth + (b.depth - a.depth) * f - bias;
    if (d > g.depth[idx]!) continue;
    g.depth[idx] = d;
    g.ch[idx] = c;
    g.cls[idx] = cls;
  }
}

/** One depth-tested cell at a projected point. Returns whether it was drawn. */
function drawPoint(g: Grid, p: Projected, ch: number, cls: number, bias: number): boolean {
  const i = Math.floor(p.x / g.cw);
  const j = Math.floor(p.y / g.lh);
  if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return false;
  const idx = j * g.cols + i;
  const d = p.depth - bias;
  if (d > g.depth[idx]!) return false;
  g.depth[idx] = d;
  g.ch[idx] = ch;
  g.cls[idx] = cls;
  return true;
}

export function createFigure(): Figure {
  // scratch space, reused every frame
  const cam: Camera = createCamera({ dist: CAMERA_DIST });
  const icoP = ICO_V.map(() => newProjected());
  const hexP = HEX_V.map(() => newProjected());
  const pa = newProjected();
  const pb = newProjected();

  function draw(g: Grid, view: FigureView): void {
    const W = g.cols * g.cw;
    const H = g.rows * g.lh;
    g.depth.fill(Infinity);
    g.ch.fill(code(' '));
    g.cls.fill(CLS.none);

    // px per world unit at the target plane: fit the shell with a small margin
    const unitPx = Math.min(W / (2 * SHELL_R * 1.3), H / (2 * 2.7));
    cam.yaw = view.yaw;
    cam.pitch = view.pitch;
    cam.focal = unitPx * CAMERA_DIST;
    cam.cx = W / 2;
    cam.cy = H / 2;
    cam.target = [0, 0, 0];
    const camPos: Vec3 = [0, 0, CAMERA_DIST];

    // 2. core: rotate, project, then light per pixel
    const coreWorld = ICO_V.map((v) => rotY(v, view.coreYaw));
    const coreView = coreWorld.map((v) => viewRot(cam, v));
    coreWorld.forEach((v, i) => project(cam, [v[0] * CORE_R, v[1] * CORE_R, v[2] * CORE_R], icoP[i]!));
    const rimClose = (n: Vec3): number => Math.max(0, dot(n, RIM));
    for (const f of ICO_F) {
      const v0 = coreView[f[0]]!;
      const v1 = coreView[f[1]]!;
      const v2 = coreView[f[2]]!;
      // on a regular icosahedron the face normal is the direction of its centre
      const fn = unit([v0[0] + v1[0] + v2[0], v0[1] + v1[1] + v2[1], v0[2] + v1[2] + v2[2]]);
      const centre: Vec3 = [fn[0] * CORE_R * 0.8, fn[1] * CORE_R * 0.8, fn[2] * CORE_R * 0.8];
      if (dot(fn, [camPos[0] - centre[0], camPos[1] - centre[1], camPos[2] - centre[2]]) <= 0) continue;
      fillTriangle(g, icoP[f[0]]!, icoP[f[1]]!, icoP[f[2]]!, (i, j, idx, w0, w1, w2, d) => {
        if (d >= g.depth[idx]!) return;
        // soft facets: mostly the face normal, a little of the sphere's normal
        const nx = fn[0] + SOFT * (w0 * v0[0] + w1 * v1[0] + w2 * v2[0]);
        const ny = fn[1] + SOFT * (w0 * v0[1] + w1 * v1[1] + w2 * v2[1]);
        const nz = fn[2] + SOFT * (w0 * v0[2] + w1 * v1[2] + w2 * v2[2]);
        const n = unit([nx, ny, nz]);
        const kd = Math.max(0, dot(n, KEY));
        const rd = rimClose(n);
        const spec = Math.max(0, dot(n, HALF)) ** 30;
        const dither = (BAYER4[(j & 3) * 4 + (i & 3)]! / 16 - 0.5) * 0.06;
        const level = clamp(0.24 + 0.58 * kd + 0.4 * rd + 0.5 * spec + dither, 0, 1);
        g.depth[idx] = d;
        g.ch[idx] = RAMP.charCodeAt(Math.floor(level * 9.99));
        if (spec > 0.4) g.cls[idx] = CLS.coreSpec;
        else if (rd > kd * 0.9 && rd > 0.2) g.cls[idx] = level < 0.55 ? CLS.rimDim : CLS.rim;
        else g.cls[idx] = level < 0.34 ? CLS.coreDark : level < 0.62 ? CLS.coreMid : CLS.coreLight;
      });
    }
    // facet seams: a dim line along every icosahedron edge, in front of the faces
    for (const [a, b] of ICO_E) {
      const pa2 = icoP[a]!;
      const pb2 = icoP[b]!;
      drawLine(g, pa2, pb2, CLS.seam, 0.06);
    }

    // 3. shell: project, find which faces look at the camera
    HEX_V.forEach((v, i) => project(cam, v, hexP[i]!));
    const front: boolean[] = HEX_FACE_N.map((n, fi) => {
      const nv = viewRot(cam, n);
      const centre = fi === FACE_TOP ? [0, SHELL_H, 0] : fi === FACE_BOTTOM ? [0, -SHELL_H, 0] : [n[0] * APOTHEM, 0, n[2] * APOTHEM];
      const cv = viewRot(cam, [centre[0]!, centre[1]! - cam.target[1], centre[2]!]);
      return dot(nv, [camPos[0] - cv[0], camPos[1] - cv[1], camPos[2] - cv[2]]) > 0;
    });

    // 3a. glass: a stipple on every front face, denser where the key light lands
    const glassFace = (fi: number, quad: readonly [number, number, number, number]): void => {
      if (!front[fi]) return;
      const lit = Math.max(0, dot(viewRot(cam, HEX_FACE_N[fi]!), KEY));
      const threshold = (0.03 + 0.14 * lit) * 16;
      const paint: PixelFn = (i, j, idx) => {
        if (BAYER4[(j & 3) * 4 + (i & 3)]! >= threshold) return;
        g.ch[idx] = code('.');
        g.cls[idx] = CLS.glass;
      };
      fillTriangle(g, hexP[quad[0]]!, hexP[quad[1]]!, hexP[quad[2]]!, paint);
      fillTriangle(g, hexP[quad[0]]!, hexP[quad[2]]!, hexP[quad[3]]!, paint);
    };
    for (let i = 0; i < 6; i++) glassFace(i, [i, (i + 1) % 6, 6 + ((i + 1) % 6), 6 + i]);
    glassFace(FACE_TOP, [0, 1, 2, 3]);
    glassFace(FACE_TOP, [0, 3, 4, 5]);

    // 3b. hidden edges first (dim, occluded by the core), then the ports, then the lit edges
    for (const e of HEX_E) {
      if (!front[e.f1] && !front[e.f2]) drawLine(g, hexP[e.a]!, hexP[e.b]!, CLS.edgeBack, 0);
    }

    // 4. ports: dotted spokes from the core out to the middle of each side face,
    //    a node on the face and a packet in transit
    PORT_DIR.forEach((dir, i) => {
      const inner: Vec3 = [dir[0] * CORE_R * 1.04, 0, dir[2] * CORE_R * 1.04];
      const outer: Vec3 = [dir[0] * APOTHEM, 0, dir[2] * APOTHEM];
      project(cam, inner, pa);
      project(cam, outer, pb);
      drawLine(g, pa, pb, CLS.port, 0.02, code('·'));
      drawPoint(g, pb, code('O'), CLS.node, 0.08);
      const f = (view.t * 0.42 + i / 6) % 1;
      const at: Vec3 = [
        outer[0] + (inner[0] - outer[0]) * f,
        0,
        outer[2] + (inner[2] - outer[2]) * f,
      ];
      project(cam, at, pa);
      drawPoint(g, pa, code('*'), CLS.packet, 0.1);
    });

    // 3c. lit edges on top, with a vertex mark where they meet
    for (const e of HEX_E) {
      if (front[e.f1] || front[e.f2]) drawLine(g, hexP[e.a]!, hexP[e.b]!, CLS.edgeFront, 0.12);
    }
    for (let i = 0; i < HEX_V.length; i++) {
      const k = i % 6;
      const cap = i < 6 ? FACE_TOP : FACE_BOTTOM;
      if (front[cap] || front[k] || front[(k + 5) % 6]) drawPoint(g, hexP[i]!, code('+'), CLS.edgeFront, 0.14);
    }
  }

  return { draw };
}

/**
 * The grid as one string of `<i class="fN">` runs and newlines. Runs are
 * coalesced by class; blank cells ride along with the current run, so a mostly
 * empty row costs almost nothing to assign.
 */
export function gridToHtml(g: Grid, prefix = 'f'): string {
  let html = '';
  for (let j = 0; j < g.rows; j++) {
    let run = '';
    let cur = 0;
    for (let i = 0; i < g.cols; i++) {
      const idx = j * g.cols + i;
      const c = g.ch[idx]!;
      if (c === 32) {
        run += ' ';
        continue;
      }
      const k = g.cls[idx]!;
      if (k !== cur) {
        html += cur ? `<i class="${prefix}${cur}">${run}</i>` : run;
        run = '';
        cur = k;
      }
      run += String.fromCharCode(c);
    }
    html += (cur ? `<i class="${prefix}${cur}">${run}</i>` : run) + '\n';
  }
  return html;
}

/** Plain text of the grid, for tests and for printing a frame to a terminal. */
export function gridToText(g: Grid): string {
  const lines: string[] = [];
  for (let j = 0; j < g.rows; j++) {
    lines.push(String.fromCharCode(...g.ch.subarray(j * g.cols, (j + 1) * g.cols)).trimEnd());
  }
  return lines.join('\n');
}
