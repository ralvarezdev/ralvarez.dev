/**
 * Draws a BusGeometry on a 2D canvas, with the kit camera.
 *
 * No libraries and no WebGL. Each object is painted back to front (painter's
 * algorithm per object, not per face) in three passes:
 *   1. an opaque-ish `elevated` fill on its front faces, so it hides what is behind it;
 *   2. an additive ('lighter') low-alpha tint per face, lit by one fixed light;
 *   3. additive neon edges, bright on front faces and faint on back faces, over a wide
 *      soft under-stroke that stands in for glow (shadowBlur is far too slow for this
 *      many strokes).
 * Labels are drawn last, as a HUD layer: sized from the projected scale so they stay
 * legible at any zoom, and de-cluttered so two never print on top of each other.
 *
 * The renderer owns the per-object highlight state (dim, glow, pulse) and the projected
 * screen coordinates; bus-pick.ts reads the latter to hit-test.
 */

import {
  type Camera,
  clamp,
  damp,
  fontMono,
  mixColor as mixHex,
  newProjected,
  type Palette,
  type Projected,
  project,
  rgba,
  type Vec3,
} from "../fx";
import { type BusGeometry, type Route, routePosition, type SceneObject } from "./bus-geometry";
import { TONE_TOKEN } from "./bus-model";
import type { Packet } from "./bus-sim";

/** Screen-space copy of one prism's vertices, refreshed every frame. */
export interface ProjectedPrism {
  x: Float32Array;
  y: Float32Array;
  depth: Float32Array;
  /** Per face: 1 when it faces the camera. */
  front: Uint8Array;
}

/** An object plus everything that changes about it while the scene runs. */
export interface Item {
  readonly obj: SceneObject;
  readonly prisms: ProjectedPrism[];
  /** Opacity now and where it is easing to (others dim when one node is active). */
  vis: number;
  visT: number;
  /** Highlight now and target. */
  hl: number;
  hlT: number;
  /** Flare from a packet passing close by; decays on its own. */
  pulse: number;
  depth: number;
  fog: number;
  /** Screen position of the anchor, from the last draw. */
  ax: number;
  ay: number;
  scale: number;
}

export interface BusRenderer {
  /** Every object, including the bus and the slab. Pickable ones have `obj.nodeId`. */
  readonly items: readonly Item[];
  setPalette(p: Palette): void;
  setActive(id: string | null): void;
  /** Ease highlights by `dt` seconds and, unless `decayPulses` is false, let packet flares die away. */
  stepVisuals(dt: number, decayPulses?: boolean): void;
  /** True when no highlight is still easing, so a still frame can stop redrawing. Pulses are ignored. */
  settled(): boolean;
  /** Make nodes flare where a packet is close to them. */
  pulseFrom(packets: readonly Packet[]): void;
  draw(ctx: CanvasRenderingContext2D, cam: Camera, packets: readonly Packet[]): void;
  /** Screen position of a node's anchor in the last frame, or null before the first. */
  anchorOf(id: string): { x: number; y: number } | null;
}

/* tuning */

/** Label font size is `scale * LABEL_PER_SCALE`, held between these. 11.5 px is the legibility floor. */
const LABEL_PER_SCALE = 0.36;
const LABEL_MIN = 11.5;
const LABEL_MAX = 17;
const LABEL_GAP = 4;

const TRAIL = 9;
const TRAIL_STEP = 0.26;

const LIGHT: Vec3 = (() => {
  const v = [-0.35, 0.8, 0.5] as const;
  const m = Math.hypot(...v);
  return [v[0] / m, v[1] / m, v[2] / m];
})();

const GRID = { nx: 17, nz: 13, step: 2, x0: -16, z0: -12 } as const;

/* renderer */

interface Drawable {
  depth: number;
  item?: Item;
  packet?: Packet;
  fog: number;
}

export function createBusRenderer(geo: BusGeometry): BusRenderer {
  const objects: SceneObject[] = [...(geo.bus ? [geo.bus] : []), geo.slab, ...geo.solids];
  const items: Item[] = objects.map((obj) => ({
    obj,
    prisms: obj.prisms.map((p) => ({
      x: new Float32Array(p.verts.length),
      y: new Float32Array(p.verts.length),
      depth: new Float32Array(p.verts.length),
      front: new Uint8Array(p.faces.length),
    })),
    vis: 1,
    visT: 1,
    hl: 0,
    hlT: 0,
    pulse: 0,
    depth: 0,
    fog: 1,
    ax: 0,
    ay: 0,
    scale: 1,
  }));
  const busItem = geo.bus ? items[0]! : null;
  const slabItem = items.find((i) => i.obj === geo.slab)!;
  const solidItems = items.filter((i) => i !== busItem && i !== slabItem);
  const byNode = new Map(items.flatMap((i) => (i.obj.nodeId ? [[i.obj.nodeId, i] as const] : [])));

  let pal!: Palette;
  let font = "ui-monospace, monospace";
  let active = false;
  let activeId: string | null = null;
  let pathNodes = new Set<string>();
  let drawn = false;
  const proj: Projected = newProjected();
  const camPos: [number, number, number] = [0, 0, 0];
  const heads: Array<[number, number, number]> = [];
  const tmp: [number, number, number] = [0, 0, 0];
  const tail: [number, number, number] = [0, 0, 0];

  const color = (item: Item): string => pal[TONE_TOKEN[item.obj.tone]];

  /* projection */

  function projectAll(cam: Camera): void {
    const sy = Math.sin(cam.yaw);
    const cy = Math.cos(cam.yaw);
    const sp = Math.sin(cam.pitch);
    const cp = Math.cos(cam.pitch);
    // The camera sits `dist` from the target, opposite the direction it looks along.
    camPos[0] = cam.target[0] - cam.dist * cp * sy;
    camPos[1] = cam.target[1] + cam.dist * sp;
    camPos[2] = cam.target[2] + cam.dist * cp * cy;

    for (const item of items) {
      item.obj.prisms.forEach((pr, i) => {
        const sp2 = item.prisms[i]!;
        pr.verts.forEach((v, k) => {
          project(cam, v, proj);
          sp2.x[k] = proj.x;
          sp2.y[k] = proj.y;
          sp2.depth[k] = proj.depth;
        });
        pr.faces.forEach((f, k) => {
          const toward =
            f.normal[0] * (camPos[0] - f.center[0]) +
            f.normal[1] * (camPos[1] - f.center[1]) +
            f.normal[2] * (camPos[2] - f.center[2]);
          sp2.front[k] = toward > 0 ? 1 : 0;
        });
      });
      project(cam, item.obj.sortPoint, proj);
      item.depth = proj.depth;
      item.fog = fogAt(proj.depth, cam);
    }
  }

  const fogAt = (depth: number, cam: Camera): number => 1 - clamp((depth - (cam.dist - 8)) / 22, 0, 1) * 0.42;

  /* drawing */

  function drawGrid(ctx: CanvasRenderingContext2D, cam: Camera): void {
    // A faint floor grid fading out radially. Segments are bucketed by alpha, so it is 5 strokes, not 400.
    const { nx, nz, step, x0, z0 } = GRID;
    const pts: Array<[number, number]> = [];
    for (let iz = 0; iz < nz; iz++) {
      for (let ix = 0; ix < nx; ix++) {
        project(cam, [x0 + ix * step, 0, z0 + iz * step], proj);
        pts.push([proj.x, proj.y]);
      }
    }
    const buckets: Array<Array<[number, number]>> = [[], [], [], [], []];
    const radius = (ix: number, iz: number): number => Math.hypot((x0 + ix * step) / 16, (z0 + iz * step) / 12);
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
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 1;
    buckets.forEach((seg, k) => {
      if (!seg.length) return;
      ctx.strokeStyle = rgba(pal["accent-3"], 0.05 + k * 0.045);
      ctx.beginPath();
      for (let m = 0; m < seg.length; m += 2) {
        ctx.moveTo(seg[m]![0], seg[m]![1]);
        ctx.lineTo(seg[m + 1]![0], seg[m + 1]![1]);
      }
      ctx.stroke();
    });
  }

  function traceFace(ctx: CanvasRenderingContext2D, sp: ProjectedPrism, idx: readonly number[]): void {
    ctx.moveTo(sp.x[idx[0]!]!, sp.y[idx[0]!]!);
    for (let k = 1; k < idx.length; k++) ctx.lineTo(sp.x[idx[k]!]!, sp.y[idx[k]!]!);
    ctx.closePath();
  }

  function drawObject(ctx: CanvasRenderingContext2D, item: Item, fog: number): void {
    const { obj } = item;
    const col = color(item);
    const a = item.vis * fog;
    const boost = 1 + item.hl * 2.1 + item.pulse * 1.8;
    const lit = Math.min(1, item.hl + item.pulse * 0.7);
    ctx.lineJoin = "round";

    // pass 1: occluder and tint, front faces only
    obj.prisms.forEach((pr, i) => {
      const sp = item.prisms[i]!;
      pr.faces.forEach((f, k) => {
        if (!sp.front[k]) return;
        ctx.beginPath();
        traceFace(ctx, sp, f.idx);
        if (obj.occluder) {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = rgba(pal["bg-elev"], obj.occluder * (0.5 + 0.5 * item.vis));
          ctx.fill();
        }
        const shade = f.top
          ? 1.45
          : 0.55 + 0.75 * Math.max(0, f.normal[0] * LIGHT[0] + f.normal[1] * LIGHT[1] + f.normal[2] * LIGHT[2]);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = rgba(col, clamp(obj.fill * a * boost * shade, 0, 1));
        ctx.fill();
      });
    });

    // pass 2: edges. Back edges faint, front edges bright, one path each.
    ctx.globalCompositeOperation = "lighter";
    for (const back of [true, false]) {
      ctx.beginPath();
      obj.prisms.forEach((pr, i) => {
        const sp = item.prisms[i]!;
        pr.faces.forEach((f, k) => {
          if ((sp.front[k] === 0) !== back) return;
          traceFace(ctx, sp, f.idx);
        });
      });
      if (!back) {
        ctx.strokeStyle = rgba(col, clamp(0.16 * a * (1 + lit * 1.2), 0, 1));
        ctx.lineWidth = 3 + lit * 5;
        ctx.stroke();
      }
      const base = back ? 0.22 : obj.edge;
      ctx.strokeStyle = rgba(
        lit > 0.05 ? mixHex(col, pal.fg, lit * 0.55) : col,
        clamp(base * a * (1 + lit * 0.5), 0, 1),
      );
      ctx.lineWidth = back ? 1 : 1.25 + lit * 0.9;
      ctx.stroke();
    }
  }

  /** Cyan on the way in, accent or green in the core, magenta on the way out. */
  function packetColor(x: number, viaBus: boolean): string {
    const { inFrom, inTo, outFrom, outTo } = geo.colorRamp;
    const t1 = clamp((x - inFrom) / (inTo - inFrom || 1), 0, 1);
    const t2 = clamp((x - outFrom) / (outTo - outFrom || 1), 0, 1);
    return mixHex(mixHex(pal["accent-3"], viaBus ? pal.success : pal.accent, t1), pal["accent-2"], t2);
  }

  function drawPacket(ctx: CanvasRenderingContext2D, cam: Camera, p: Packet, fog: number): void {
    const r: Route = p.route;
    routePosition(r, p.s, tmp);
    const [hx, hy, hz] = tmp;
    let gate = 0;
    for (const gx of geo.portXs) gate = Math.max(gate, Math.exp(-(((hx - gx) / 0.8) ** 2)));
    const onPath = activeId !== null && r.nodeIds.includes(activeId);
    const dim = !active ? 1 : onPath ? 1.25 : 0.25;
    const col = mixHex(packetColor(hx, r.viaBus), pal.fg, gate * 0.6);
    project(cam, [hx, hy, hz], proj);
    const headX = proj.x;
    const headY = proj.y;
    const rad = Math.max(1.4, proj.scale * 0.1 * (1 + gate * 0.9));

    // trail: the same polyline, sampled further back, fading and thinning
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    let px = headX;
    let py = headY;
    for (let k = 1; k <= TRAIL; k++) {
      const s = p.s - k * TRAIL_STEP;
      if (s < 0) break;
      if (s > r.length) {
        px = Number.NaN;
        continue;
      }
      routePosition(r, s, tail);
      project(cam, [tail[0], tail[1], tail[2]], proj);
      const fade = 1 - k / (TRAIL + 1);
      ctx.strokeStyle = rgba(packetColor(tail[0], r.viaBus), 0.75 * fade * fade * fog * dim);
      ctx.lineWidth = Math.max(0.8, rad * 1.5 * fade);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(proj.x, proj.y);
      ctx.stroke();
      px = proj.x;
      py = proj.y;
    }
    if (p.s > r.length) return;
    ctx.fillStyle = rgba(col, 0.16 * fog * dim);
    ctx.beginPath();
    ctx.arc(headX, headY, rad * 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(col, 0.45 * fog * dim);
    ctx.beginPath();
    ctx.arc(headX, headY, rad * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(mixHex(col, pal.fg, 0.75), clamp(fog * dim, 0, 1));
    ctx.beginPath();
    ctx.arc(headX, headY, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  interface Placed {
    x0: number;
    x1: number;
    y0: number;
    y1: number;
  }

  /** Labels last, as a HUD layer that nothing occludes. Greedy by rank so a clash drops the least important. */
  function drawLabels(ctx: CanvasRenderingContext2D, cam: Camera): void {
    const nodes = items.filter((i) => i.obj.anchor && i.obj.label);
    for (const item of nodes) {
      project(cam, item.obj.anchor!, proj);
      item.ax = proj.x;
      item.ay = proj.y;
      item.scale = proj.scale;
    }
    const rank = (i: Item): number => (i.hlT > 0.5 ? -1 : i.obj.labelRank);
    nodes.sort((a, b) => rank(a) - rank(b));

    ctx.globalCompositeOperation = "source-over";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    const placed: Placed[] = [];
    for (const item of nodes) {
      if (!item.obj.label) continue;
      const size = Math.round(clamp(item.scale * LABEL_PER_SCALE, LABEL_MIN, LABEL_MAX) * 2) / 2;
      const text = item.obj.label.toUpperCase();
      ctx.font = `600 ${size}px ${font}`;
      const w = ctx.measureText(text).width;
      const box: Placed = {
        x0: item.ax - w / 2 - LABEL_GAP,
        x1: item.ax + w / 2 + LABEL_GAP,
        y0: item.ay - 6 - size - LABEL_GAP,
        y1: item.ay - 6 + LABEL_GAP,
      };
      const forced = item.hlT > 0.5;
      if (!forced && placed.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0)) continue;
      placed.push(box);
      // Dimmed nodes keep a readable floor: a label should never vanish just because another node is active.
      const alpha = (0.55 + 0.45 * item.vis) * (0.85 + 0.15 * item.hl);
      ctx.strokeStyle = rgba(pal.bg, 0.85 * (0.5 + 0.5 * item.vis));
      ctx.fillStyle = rgba(mixHex(pal.fg, color(item), 0.35 + 0.65 * item.hl), clamp(alpha, 0, 1));
      ctx.strokeText(text, item.ax, item.ay - 6);
      ctx.fillText(text, item.ax, item.ay - 6);
    }
  }

  const sorted: Drawable[] = [];

  return {
    items,
    setPalette(p): void {
      pal = p;
      font = fontMono();
    },
    setActive(id): void {
      active = id !== null;
      activeId = id;
      pathNodes = new Set<string>();
      if (id !== null) {
        const allRoutes = geo.routes.flatMap((bySrc) => bySrc.flatMap((list) => list));
        for (const r of allRoutes) {
          if (r.nodeIds.includes(id)) for (const nid of r.nodeIds) pathNodes.add(nid);
        }
        pathNodes.add(id);
      }
      for (const item of items) {
        const nid = item.obj.nodeId;
        const on = id !== null && nid === id;
        const inPath = id !== null && nid !== null && pathNodes.has(nid);
        item.visT = id === null || on ? 1 : inPath ? 0.85 : nid ? 0.18 : 0.3;
        item.hlT = on ? 1 : inPath ? 0.42 : 0;
      }
    },
    stepVisuals(dt, decayPulses = true): void {
      const decay = decayPulses ? Math.exp(-dt * 3.2) : 1;
      for (const item of items) {
        item.vis = damp(item.vis, item.visT, 11, dt);
        item.hl = damp(item.hl, item.hlT, 11, dt);
        item.pulse *= decay;
      }
    },
    settled: () => items.every((i) => Math.abs(i.vis - i.visT) < 0.01 && Math.abs(i.hl - i.hlT) < 0.01),
    pulseFrom(packets): void {
      heads.length = 0;
      for (const p of packets) {
        if (p.s > p.route.length) continue;
        heads.push(routePosition(p.route, p.s, [0, 0, 0]));
      }
      for (const item of items) {
        const fn = item.obj.pulse;
        if (!fn) continue;
        for (const h of heads) {
          const v = fn(h[0], h[1], h[2]);
          if (v > item.pulse) item.pulse = v;
        }
      }
    },
    draw(ctx, cam, packets): void {
      projectAll(cam);
      drawn = true;
      if (busItem) drawObject(ctx, busItem, 1); // beneath the floor
      drawGrid(ctx, cam);
      drawObject(ctx, slabItem, 1);

      // the dashed ring on the slab: decoration that says "this is a hexagon"
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(pal["accent-2"], 0.35);
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      geo.ring.forEach((v, i) => {
        project(cam, v, proj);
        if (i) ctx.lineTo(proj.x, proj.y);
        else ctx.moveTo(proj.x, proj.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      sorted.length = 0;
      for (const item of solidItems) sorted.push({ depth: item.depth, item, fog: item.fog });
      for (const p of packets) {
        routePosition(p.route, Math.min(p.s, p.route.length), tmp);
        project(cam, [tmp[0], tmp[1], tmp[2]], proj);
        sorted.push({ depth: proj.depth, packet: p, fog: fogAt(proj.depth, cam) });
      }
      sorted.sort((a, b) => b.depth - a.depth);
      for (const d of sorted) {
        if (d.item) drawObject(ctx, d.item, d.fog);
        else if (d.packet) drawPacket(ctx, cam, d.packet, d.fog);
      }
      drawLabels(ctx, cam);
      ctx.globalCompositeOperation = "source-over";
    },
    anchorOf(id): { x: number; y: number } | null {
      const item = byNode.get(id);
      return item && drawn ? { x: item.ax, y: item.ay } : null;
    },
  };
}
