/**
 * Drawing for the lidar scene: the phosphor point cloud, the sweep wedge, the
 * robot, a bloom pass, and the lock-on boxes.
 *
 * Performance notes, because the cloud is tens of thousands of points:
 *  - Points are bucketed by (class x alpha level) and drawn as ONE path and one
 *    fill per bucket, with additive blending. Changing fillStyle per point would
 *    dominate the frame; bucketing avoids it.
 *  - Screen positions go into preallocated typed arrays; nothing is allocated per
 *    frame or per point.
 *  - Bloom downsamples the canvas twice, blurs the small copy and adds both back.
 *
 * All colour comes from the palette tokens (see `setPalette`).
 */

import { clamp, fontMono, type Palette, rgba, type StageContext } from "../fx";
import { mixRgb, parseColor, type RGB, rgbaOf } from "../fx/palette";
import { type Arena, POINT_CLASS_COUNT, PointClass, type PointClassId, SENSOR_H } from "./lidar-arena";
import type { LidarCamera } from "./lidar-camera";
import { FAN_SIZE, LIVE_CAP, type LidarSim, MEMORY_CAP, type PointBuffer } from "./lidar-sim";

/** Alpha quantisation: fewer levels = fewer fills per frame. */
const LEVELS = 8;
/** Smallest and largest point sprite, CSS px. Legibility depends on the floor here. */
const POINT_MIN = 1.9;
const POINT_MAX = 3.4;
const MEMORY_POINT_MIN = 1.6;
/** Point size in world units, so near points are larger and far ones recede. */
const POINT_WORLD = 0.105;
/** The newest tenth of a point's life is drawn as the bright "head". */
const HEAD_FRACTION = 0.1;
/** Wire-frame edges between the robot box's 8 corners. */
const BOX_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

export interface LidarRenderer {
  /** Re-read tokens. Call on creation and whenever the theme changes. */
  setPalette(pal: Palette): void;
  /** Size the bloom buffers to the canvas. Call from the stage's `build`. */
  resize(canvas: HTMLCanvasElement): void;
  draw(sc: StageContext, sim: LidarSim, lc: LidarCamera, arena: Arena): void;
  /** Number of points drawn by the last frame, for diagnostics. */
  readonly drawn: number;
}

export function createLidarRenderer(): LidarRenderer {
  // Colour per class, and its rgba() string per alpha level.
  let colour: RGB[] = [];
  let styles: string[][] = [];
  let pal: Palette | null = null;
  let mono = "";

  // Bloom scratch canvases. Created lazily (never at import time).
  let half: HTMLCanvasElement | null = null;
  let quarter: HTMLCanvasElement | null = null;
  let eighth: HTMLCanvasElement | null = null;

  // Screen-space point scratch, shared by the live and memory layers.
  const total = LIVE_CAP + MEMORY_CAP;
  const sx = new Float32Array(total);
  const sy = new Float32Array(total);
  const ss = new Float32Array(total);
  const bucketOf = new Uint8Array(total);
  const order = new Uint16Array(total);
  const counts = new Uint32Array(POINT_CLASS_COUNT * LEVELS + 1);
  let n = 0;
  let drawn = 0;

  function setPalette(p: Palette): void {
    pal = p;
    mono = `500 11px ${fontMono()}`;
    const muted = parseColor(p["fg-muted"]);
    const fg = parseColor(p.fg);
    const accent3 = parseColor(p["accent-3"]);
    colour = [
      mixRgb(muted, accent3, 0.55), // floor: quiet, so the rings read as texture
      accent3, // walls
      mixRgb(parseColor(p.danger), fg, 0.3), // red pillar (same mix as --sig-red in the CSS legend)
      mixRgb(parseColor(p.success), fg, 0.3), // green pillar
      parseColor(p.accent), // parking slot
      mixRgb(accent3, fg, 0.55), // sweep head: near-white leading edge
    ];
    styles = colour.map((c) => Array.from({ length: LEVELS }, (_, l) => rgbaOf(c, ((l + 1) / LEVELS) ** 1.15)));
  }

  function resize(canvas: HTMLCanvasElement): void {
    half ??= document.createElement("canvas");
    quarter ??= document.createElement("canvas");
    eighth ??= document.createElement("canvas");
    half.width = Math.max(1, canvas.width >> 1);
    half.height = Math.max(1, canvas.height >> 1);
    quarter.width = Math.max(1, canvas.width >> 2);
    quarter.height = Math.max(1, canvas.height >> 2);
    eighth.width = Math.max(1, canvas.width >> 3);
    eighth.height = Math.max(1, canvas.height >> 3);
  }

  /**
   * Project one buffer into the shared screen arrays. The memory layer is the
   * dim long-lived map; the live layer is the bright phosphor sweep.
   */
  function collect(b: PointBuffer, t: number, life: number, memory: boolean, lc: LidarCamera): void {
    const headLife = HEAD_FRACTION * life;
    const dist = lc.cam.dist;
    for (let i = 0; i < b.cap; i++) {
      const born = b.born[i] ?? Number.NEGATIVE_INFINITY;
      const age = t - born;
      if (age >= life || age < 0) continue;
      const p = lc.at(b.x[i] ?? 0, b.y[i] ?? 0, b.z[i] ?? 0);
      if (!p.visible) continue;
      let a = memory ? 0.2 + 0.3 * (1 - age / life) : (1 - age / life) ** 1.1;
      // Depth cue: far points are dimmer, like real range falloff.
      a *= clamp(1.35 - p.depth / (dist * 1.9), 0.4, 1);
      const bCls = b.cls[i] ?? PointClass.Floor;
      if (bCls === PointClass.Floor) a *= 0.85;
      if (a < 0.04) continue;
      const level = Math.min(LEVELS - 1, (a * LEVELS) | 0);
      const head = !memory && age < headLife;
      const cls = head ? PointClass.Head : bCls;
      sx[n] = p.x;
      sy[n] = p.y;
      ss[n] = clamp(p.scale * POINT_WORLD * (head ? 1.25 : 1), memory ? MEMORY_POINT_MIN : POINT_MIN, POINT_MAX);
      const bucket = cls * LEVELS + level;
      bucketOf[n] = bucket;
      const nextBucket = bucket + 1;
      counts[nextBucket] = (counts[nextBucket] ?? 0) + 1;
      n++;
    }
  }

  function drawPoints(ctx: CanvasRenderingContext2D, sim: LidarSim, lc: LidarCamera): void {
    counts.fill(0);
    n = 0;
    collect(sim.memory, sim.t, sim.memoryLife(), true, lc);
    collect(sim.live, sim.t, sim.liveLife(), false, lc);
    const buckets = POINT_CLASS_COUNT * LEVELS;
    for (let b = 1; b <= buckets; b++) counts[b] = (counts[b] ?? 0) + (counts[b - 1] ?? 0);
    const write = counts.slice(); // running write offsets
    for (let i = 0; i < n; i++) {
      const bkt = bucketOf[i] ?? 0;
      const pos = write[bkt] ?? 0;
      order[pos] = i;
      write[bkt] = pos + 1;
    }
    for (let b = 0; b < buckets; b++) {
      const start = counts[b] ?? 0;
      const end = counts[b + 1] ?? start;
      if (start === end) continue;
      const style = styles[(b / LEVELS) | 0]?.[b % LEVELS];
      if (!style) continue;
      ctx.fillStyle = style;
      ctx.beginPath();
      for (let k = start; k < end; k++) {
        const i = order[k] ?? 0;
        const s = ss[i] ?? POINT_MIN;
        ctx.rect((sx[i] ?? 0) - s / 2, (sy[i] ?? 0) - s / 2, s, s);
      }
      ctx.fill();
    }
    drawn = n;
  }

  /** The translucent floor wedge trailing the beam, so the sweep itself is visible. */
  function drawFan(ctx: CanvasRenderingContext2D, sim: LidarSim, lc: LidarCamera): void {
    const { fan } = sim;
    if (fan.count < 3) return;
    const { x: rx, z: rz } = sim.robot;
    const origin = lc.at(rx, 0.02, rz);
    if (!origin.visible) return;
    const o0 = origin.x;
    const o1 = origin.y;
    const wallStyle = styles[PointClass.Wall]?.[LEVELS - 1];
    const headStyle = styles[PointClass.Head]?.[LEVELS - 1];
    if (!wallStyle || !headStyle) return;
    ctx.fillStyle = wallStyle;
    const m = Math.min(fan.count, FAN_SIZE);
    let px = 0;
    let py = 0;
    let have = false;
    for (let k = m - 1; k >= 0; k--) {
      // oldest -> newest
      const idx = (fan.count - 1 - k) % FAN_SIZE;
      const ang = fan.angle[idx] ?? 0;
      const d = fan.dist[idx] ?? 0;
      const q = lc.at(rx + Math.cos(ang) * d, 0.02, rz + Math.sin(ang) * d);
      if (!q.visible) {
        have = false;
        continue;
      }
      if (have) {
        const f = 1 - k / m;
        ctx.globalAlpha = 0.2 * f * f;
        ctx.beginPath();
        ctx.moveTo(o0, o1);
        ctx.lineTo(px, py);
        ctx.lineTo(q.x, q.y);
        ctx.closePath();
        ctx.fill();
      }
      px = q.x;
      py = q.y;
      have = true;
    }
    // Bright leading edge.
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = headStyle;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(o0, o1);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** The robot: a wire-frame box plus the lidar puck and the live beam direction. Exaggerated so it reads. */
  function drawRobot(ctx: CanvasRenderingContext2D, sim: LidarSim, lc: LidarCamera): void {
    const { x, z, hd } = sim.robot;
    const c = Math.cos(hd);
    const s = Math.sin(hd);
    const L = 1.3;
    const Wd = 0.9;
    const corners: Array<readonly [number, number]> = [
      [-L, -Wd],
      [L, -Wd],
      [L, Wd],
      [-L, Wd],
    ];
    const screen: Array<[number, number] | null> = [];
    for (const y of [0.2, 0.8]) {
      for (const [lx, lz] of corners) {
        const p = lc.at(x + lx * c - lz * s, y, z + lx * s + lz * c);
        screen.push(p.visible ? [p.x, p.y] : null);
      }
    }
    const slotStyle = styles[PointClass.Slot]?.[LEVELS - 1];
    const headStyle = styles[PointClass.Head]?.[LEVELS - 1];
    if (!slotStyle || !headStyle) return;
    ctx.strokeStyle = slotStyle;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    for (const [a, b] of BOX_EDGES) {
      const pa = screen[a];
      const pb = screen[b];
      if (pa && pb) {
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
      }
    }
    // Puck: a ring at sensor height.
    const PUCK_SEGMENTS = 14;
    for (let i = 0; i <= PUCK_SEGMENTS; i++) {
      const a = (i / PUCK_SEGMENTS) * Math.PI * 2;
      const p = lc.at(x + Math.cos(a) * 0.4, SENSOR_H, z + Math.sin(a) * 0.4);
      if (!p.visible) continue;
      if (i) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    }
    ctx.stroke();
    const hub = lc.at(x, SENSOR_H, z);
    if (hub.visible) {
      const q0 = hub.x;
      const q1 = hub.y;
      ctx.globalAlpha = 1;
      ctx.fillStyle = headStyle;
      ctx.beginPath();
      ctx.arc(q0, q1, 2.6, 0, Math.PI * 2);
      ctx.fill();
      const tip = lc.at(x + Math.cos(sim.azimuth) * 1.2, SENSOR_H, z + Math.sin(sim.azimuth) * 1.2);
      if (tip.visible) {
        ctx.beginPath();
        ctx.moveTo(q0, q1);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Bloom: 3-step downsample pyramid (avoids CPU-bound ctx.filter blur on Safari/Linux). */
  function bloom(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, dpr: number): void {
    if (!half || !quarter || !eighth) return;
    const hctx = half.getContext("2d");
    const qctx = quarter.getContext("2d");
    const ectx = eighth.getContext("2d");
    if (!hctx || !qctx || !ectx) return;
    for (const c of [hctx, qctx, ectx]) {
      c.globalCompositeOperation = "copy";
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
    }
    hctx.drawImage(canvas, 0, 0, half.width, half.height);
    qctx.drawImage(half, 0, 0, quarter.width, quarter.height);
    ectx.drawImage(quarter, 0, 0, eighth.width, eighth.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = 0.65;
    ctx.drawImage(eighth, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 0.42;
    ctx.drawImage(quarter, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 0.22;
    ctx.drawImage(half, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Lock-on boxes: corner brackets that snap in from a larger size the first
   * time the sweep hits an object, then ping slightly on every later pass.
   * The label appears once the box has locked.
   */
  function drawBoxes(sc: StageContext, sim: LidarSim, lc: LidarCamera, arena: Arena): void {
    const palette = pal;
    if (!palette) return;
    const { ctx, width } = sc;
    ctx.globalCompositeOperation = "source-over";
    ctx.font = mono;
    ctx.textBaseline = "alphabetic";
    const hold = sim.lockHold();
    arena.targets.forEach((target, ti) => {
      const state = sim.targets[ti];
      if (!state) return;
      const since = sim.t - state.lastHit;
      if (since > hold + 0.5) return;
      const fade = since > hold ? 1 - (since - hold) / 0.5 : 1;
      const k = Math.min(1, (sim.t - state.lockT) / 0.45);
      const e = 1 - (1 - k) ** 3;
      const [x0, y0, z0, x1, y1, z1] = target.box;
      let minx = 1e9;
      let miny = 1e9;
      let maxx = -1e9;
      let maxy = -1e9;
      for (let i = 0; i < 8; i++) {
        const p = lc.at(i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0);
        if (!p.visible) return;
        minx = Math.min(minx, p.x);
        maxx = Math.max(maxx, p.x);
        miny = Math.min(miny, p.y);
        maxy = Math.max(maxy, p.y);
      }
      const pad = 6;
      const grow = 1 + (1 - e) * 1.5;
      const pulse = Math.exp(-since * 5);
      const cx = (minx + maxx) / 2;
      const cy = (miny + maxy) / 2;
      const hw = ((maxx - minx) / 2 + pad) * grow;
      const hh = ((maxy - miny) / 2 + pad) * grow;
      const col = colour[target.cls as PointClassId];
      if (!col) return;
      const arm = Math.min(11, hw * 0.6, hh * 0.6);
      ctx.globalAlpha = fade * (0.3 + 0.7 * e);
      ctx.strokeStyle = rgbaOf(col, 1);
      ctx.lineWidth = 1 + pulse * 0.8;
      ctx.beginPath();
      for (const [ux, uy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const) {
        const px = cx + ux * hw;
        const py = cy + uy * hh;
        ctx.moveTo(px - ux * arm, py);
        ctx.lineTo(px, py);
        ctx.lineTo(px, py - uy * arm);
      }
      ctx.stroke();
      ctx.globalAlpha *= 0.28;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);
      if (e > 0.5) {
        ctx.globalAlpha = fade * Math.min(1, (e - 0.5) * 2);
        const tw = ctx.measureText(target.label).width + 10;
        const ly = cy - hh - 20 < 4 ? cy + hh + 4 : cy - hh - 20;
        const lx = Math.min(width - tw - 6, Math.max(6, cx - hw));
        ctx.fillStyle = rgba(palette.bg, 0.8);
        ctx.fillRect(lx, ly, tw, 16);
        ctx.fillStyle = rgbaOf(col, 1);
        ctx.fillRect(lx, ly, 2, 16);
        ctx.fillStyle = palette.fg; // text in --fg for contrast; the bar carries the class colour
        ctx.fillText(target.label, lx + 7, ly + 11.5);
      }
    });
    ctx.globalAlpha = 1;
  }

  return {
    setPalette,
    resize,
    get drawn() {
      return drawn;
    },
    draw(sc, sim, lc, arena) {
      const { ctx, canvas, dpr } = sc;
      ctx.globalCompositeOperation = "lighter";
      drawFan(ctx, sim, lc);
      drawPoints(ctx, sim, lc);
      drawRobot(ctx, sim, lc);
      bloom(ctx, canvas, dpr);
      drawBoxes(sc, sim, lc, arena);
      ctx.globalCompositeOperation = "source-over";
    },
  };
}
