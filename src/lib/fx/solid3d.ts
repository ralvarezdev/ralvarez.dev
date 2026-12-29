/**
 * Shared 3D prism geometry builders and holographic CAD renderer over Canvas 2D.
 * Used by BusScene, WarehouseScene, and MonolithScene so every 3D figure shares
 * consistent lighting, back-face culling, additive wireframe glow, and radial
 * floor grids without a WebGL/Three.js runtime.
 */

import { clamp, type Vec3 } from "./math";
import { mixColor, type Palette, rgba } from "./palette";
import { type Camera, newProjected, project } from "./projection";

export type Point2 = readonly [number, number];

export interface Face {
  /** Indices into the prism's `verts`, in drawing order. */
  idx: readonly number[];
  /** Outward unit normal. */
  normal: Vec3;
  center: Vec3;
  top: boolean;
}

export interface Prism {
  verts: Vec3[];
  faces: Face[];
}

export const SOLID_LIGHT: Vec3 = (() => {
  const v = [-0.35, 0.8, 0.5] as const;
  const m = Math.hypot(...v);
  return [v[0] / m, v[1] / m, v[2] / m];
})();

/** A polygon in XZ extruded between y0 and y1 with outward unit normals. */
export function prism(poly: readonly Point2[], y0: number, y1: number): Prism {
  const n = poly.length;
  const verts: Vec3[] = [];
  for (const p of poly) verts.push([p[0], y0, p[1]]);
  for (const p of poly) verts.push([p[0], y1, p[1]]);
  let cx = 0;
  let cz = 0;
  for (const p of poly) {
    cx += p[0] / n;
    cz += p[1] / n;
  }
  const top = poly.map((_, i) => n + i);
  const bottom = poly.map((_, i) => i);
  const faces: Face[] = [
    { idx: top, normal: [0, 1, 0], center: [cx, y1, cz], top: true },
    { idx: bottom, normal: [0, -1, 0], center: [cx, y0, cz], top: false },
  ];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = poly[i]!;
    const b = poly[j]!;
    let nx = b[1] - a[1];
    let nz = -(b[0] - a[0]);
    const len = Math.hypot(nx, nz) || 1;
    nx /= len;
    nz /= len;
    const mx = (a[0] + b[0]) / 2;
    const mz = (a[1] + b[1]) / 2;
    if (nx * (mx - cx) + nz * (mz - cz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    faces.push({ idx: [i, j, n + j, n + i], normal: [nx, 0, nz], center: [mx, (y0 + y1) / 2, mz], top: false });
  }
  return { verts, faces };
}

export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Prism =>
  prism(
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    y0,
    y1,
  );

export const cylinder = (cx: number, cz: number, radius: number, y0: number, y1: number, sides = 8): Prism =>
  prism(
    Array.from(
      { length: sides },
      (_, i): Point2 => [
        cx + radius * Math.cos((i * Math.PI * 2) / sides),
        cz + radius * Math.sin((i * Math.PI * 2) / sides),
      ],
    ),
    y0,
    y1,
  );

export const hex = (cx: number, cz: number, radius: number, y0: number, y1: number): Prism =>
  cylinder(cx, cz, radius, y0, y1, 6);

export interface LitPrismStyle {
  /** Edge and face tint color. */
  color: string;
  /** Opaque-ish interior fill (usually `pal["bg-elev"]`). */
  occluderColor: string;
  /** Optional fg highlight color mixed onto edges when `lit > 0`. */
  highlightColor?: string;
  /** Occluder opacity on front faces (0..1). Defaults to 0.72. */
  occluder?: number;
  /** Additive face tint alpha (0..1). Defaults to 0.14. */
  fill?: number;
  /** Front edge opacity (0..1). Defaults to 0.85. */
  edge?: number;
  /** Overall opacity multiplier (0..1). Defaults to 1. */
  alpha?: number;
  /** Highlight intensity (0..1). Defaults to 0. */
  lit?: number;
  /** Optional solid top/front alpha override for crisp marks. */
  solidTop?: number;
}

export interface RadialGridOptions {
  nx: number;
  nz: number;
  step: number;
  x0: number;
  z0: number;
  y?: number;
  rx?: number;
  rz?: number;
  color?: string;
  alphaBase?: number;
  alphaStep?: number;
}

function cameraPos(cam: Camera): Vec3 {
  const sy = Math.sin(cam.yaw);
  const cy = Math.cos(cam.yaw);
  const sp = Math.sin(cam.pitch);
  const cp = Math.cos(cam.pitch);
  return [cam.target[0] - cam.dist * cp * sy, cam.target[1] + cam.dist * sp, cam.target[2] + cam.dist * cp * cy];
}

function traceIndices(ctx: CanvasRenderingContext2D, sx: Float32Array, sy: Float32Array, idx: readonly number[]): void {
  ctx.moveTo(sx[idx[0]!]!, sy[idx[0]!]!);
  for (let k = 1; k < idx.length; k++) ctx.lineTo(sx[idx[k]!]!, sy[idx[k]!]!);
  ctx.closePath();
}

/**
 * Three-pass holographic CAD prism renderer:
 * 1) occluder + directional-lit additive fill on front faces,
 * 2) faint back wireframe edges,
 * 3) soft additive glow under-stroke + crisp bright front edges.
 */
export function drawLitPrism(ctx: CanvasRenderingContext2D, cam: Camera, p: Prism, style: LitPrismStyle): void {
  const camPos = cameraPos(cam);
  const proj = newProjected();
  const sx = new Float32Array(p.verts.length);
  const sy = new Float32Array(p.verts.length);
  const front = new Uint8Array(p.faces.length);

  for (let k = 0; k < p.verts.length; k++) {
    project(cam, p.verts[k]!, proj);
    sx[k] = proj.x;
    sy[k] = proj.y;
  }
  for (let k = 0; k < p.faces.length; k++) {
    const f = p.faces[k]!;
    const toward =
      f.normal[0] * (camPos[0] - f.center[0]) +
      f.normal[1] * (camPos[1] - f.center[1]) +
      f.normal[2] * (camPos[2] - f.center[2]);
    front[k] = toward > 0 ? 1 : 0;
  }

  const col = style.color;
  const a = style.alpha ?? 1;
  const occ = style.occluder ?? 0.72;
  const fill = style.fill ?? 0.14;
  const edge = style.edge ?? 0.85;
  const lit = style.lit ?? 0;
  const hlCol = style.highlightColor ?? col;

  ctx.save();
  ctx.lineJoin = "round";

  for (let k = 0; k < p.faces.length; k++) {
    if (!front[k]) continue;
    const f = p.faces[k]!;
    ctx.beginPath();
    traceIndices(ctx, sx, sy, f.idx);
    if (occ > 0) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(style.occluderColor, occ * a);
      ctx.fill();
    }
    if (f.top && style.solidTop !== undefined) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(col, style.solidTop * a);
      ctx.fill();
    } else {
      const shade = f.top
        ? 1.45
        : 0.55 +
          0.75 *
            Math.max(0, f.normal[0] * SOLID_LIGHT[0] + f.normal[1] * SOLID_LIGHT[1] + f.normal[2] * SOLID_LIGHT[2]);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = rgba(col, clamp(fill * a * shade * (1 + lit * 1.4), 0, 1));
      ctx.fill();
    }
  }

  ctx.globalCompositeOperation = "lighter";
  for (const back of [true, false]) {
    ctx.beginPath();
    for (let k = 0; k < p.faces.length; k++) {
      if ((front[k] === 0) !== back) continue;
      traceIndices(ctx, sx, sy, p.faces[k]!.idx);
    }
    if (!back) {
      ctx.strokeStyle = rgba(col, clamp(0.16 * a * (1 + lit * 1.2), 0, 1));
      ctx.lineWidth = 3 + lit * 4;
      ctx.stroke();
    }
    const base = back ? 0.2 : edge;
    ctx.strokeStyle = rgba(
      lit > 0.05 ? mixColor(col, hlCol, lit * 0.55) : col,
      clamp(base * a * (1 + lit * 0.4), 0, 1),
    );
    ctx.lineWidth = back ? 0.9 : 1.25 + lit * 0.8;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a radial-faded perspective floor grid in 5 alpha-bucketed strokes,
 * matching BusScene's holographic ground plane.
 */
export function drawRadialGrid(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  pal: Palette,
  opts: RadialGridOptions,
): void {
  const { nx, nz, step, x0, z0 } = opts;
  const y = opts.y ?? 0;
  const rx = opts.rx ?? Math.max(1, ((nx - 1) * step) / 2);
  const rz = opts.rz ?? Math.max(1, ((nz - 1) * step) / 2);
  const cx = x0 + ((nx - 1) * step) / 2;
  const cz = z0 + ((nz - 1) * step) / 2;
  const color = opts.color ?? pal["accent-3"];
  const alphaBase = opts.alphaBase ?? 0.05;
  const alphaStep = opts.alphaStep ?? 0.045;
  const proj = newProjected();

  const pts: Array<[number, number]> = [];
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      project(cam, [x0 + ix * step, y, z0 + iz * step], proj);
      pts.push([proj.x, proj.y]);
    }
  }
  const buckets: Array<Array<[number, number]>> = [[], [], [], [], []];
  const radius = (ix: number, iz: number): number => Math.hypot((x0 + ix * step - cx) / rx, (z0 + iz * step - cz) / rz);
  const add = (a: [number, number], b: [number, number], ra: number, rb: number): void => {
    const v = Math.max(0, 1 - (ra + rb) / 2);
    if (v > 0.02) buckets[Math.min(4, (v * 5) | 0)]!.push(a, b);
  };
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = pts[iz * nx + ix]!;
      if (ix < nx - 1) add(a, pts[iz * nx + ix + 1]!, radius(ix, iz), radius(ix + 1, iz));
      if (iz < nz - 1) add(a, pts[(iz + 1) * nx + ix]!, radius(ix, iz), radius(ix, iz + 1));
    }
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineWidth = 1;
  buckets.forEach((seg, k) => {
    if (!seg.length) return;
    ctx.strokeStyle = rgba(color, alphaBase + k * alphaStep);
    ctx.beginPath();
    for (let m = 0; m < seg.length; m += 2) {
      ctx.moveTo(seg[m]![0], seg[m]![1]);
      ctx.lineTo(seg[m + 1]![0], seg[m + 1]![1]);
    }
    ctx.stroke();
  });
  ctx.restore();
}
