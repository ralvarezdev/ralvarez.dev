/**
 * Turns an Architecture (bus-model.ts) into solids and packet routes.
 *
 * World space: x is the direction of flow (left to right), y is up, z comes
 * toward the default camera. Every solid is a convex prism (a polygon in XZ
 * extruded between two heights), so the renderer can cull back faces with one
 * dot product and the picker can reuse the projected faces.
 *
 * Placement is derived from each node's `stage`, never from its id, and routes
 * are derived from the links by walking the graph, so a different architecture
 * with more or fewer protocols, consumers or core nodes lays itself out.
 *
 * No drawing and no DOM here: this file only produces numbers.
 */

import type { Vec3 } from "../fx";
import { type Architecture, type ArchNode, type ArchTone, validateArchitecture } from "./bus-model";

/* solids */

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

type Point2 = readonly [number, number];

/** A polygon in XZ extruded between y0 and y1. */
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
    // Point away from the centre, whatever the winding.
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

export const hex = (cx: number, cz: number, radius: number, y0: number, y1: number): Prism =>
  prism(
    Array.from(
      { length: 6 },
      (_, i): Point2 => [cx + radius * Math.cos((i * Math.PI) / 3), cz + radius * Math.sin((i * Math.PI) / 3)],
    ),
    y0,
    y1,
  );

export interface SceneObject {
  /** Set for nodes the reader can pick; null for decoration (pipes, the floor slab). */
  nodeId: string | null;
  tone: ArchTone | "floor";
  prisms: Prism[];
  /** Additive tint per face, edge brightness and occluder opacity: see bus-render.ts. */
  fill: number;
  edge: number;
  occluder: number;
  /** Where the label sits and the tooltip points; null for decoration. */
  anchor: Vec3 | null;
  /** Text painted on the canvas at `anchor`. */
  label: string | null;
  /** When labels collide the lower rank is kept: the domain first, the bus last. */
  labelRank: number;
  /** The point whose depth orders this object among the others. */
  sortPoint: Vec3;
  /** 0..1: how much a packet at (x, y, z) should make this object flare. */
  pulse?: (x: number, y: number, z: number) => number;
}

/* routes */

export interface Route {
  points: Vec3[];
  /** Cumulative length at each point. */
  cum: number[];
  length: number;
  /** True when the path runs along the bus rather than through the core. */
  viaBus: boolean;
  /** Node IDs along this route (for end-to-end signal-path highlighting). */
  readonly nodeIds: readonly string[];
}

/** Position `s` units along a route (clamped), written into `out`. */
export function routePosition(route: Route, s: number, out: [number, number, number]): [number, number, number] {
  const clamped = s < 0 ? 0 : s > route.length ? route.length : s;
  let k = 1;
  while (k < route.cum.length - 1 && route.cum[k]! < clamped) k++;
  const a = route.points[k - 1]!;
  const b = route.points[k]!;
  const span = route.cum[k]! - route.cum[k - 1]!;
  const t = span > 0 ? (clamped - route.cum[k - 1]!) / span : 0;
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}

/* layout */

export interface Layout {
  /** Height of every data pipe, so a packet enters a block through its middle. */
  pipeY: number;
  pipeWidth: number;
  /** Spacing between stacked blocks, along z. */
  laneGap: number;
  /** |x| of the protocol and consumer blocks. */
  blockX: number;
  /** |x| of the two ports. */
  portX: number;
  /** Spacing between core nodes, along x. */
  coreGap: number;
  /** Height of the bus beam, under the floor. */
  busY: number;
}

export const DEFAULT_LAYOUT: Layout = {
  pipeY: 0.7,
  pipeWidth: 0.3,
  laneGap: 3.6,
  blockX: 9.8,
  portX: 5.6,
  coreGap: 2.5,
  busY: -0.9,
};

interface Placement {
  node: ArchNode;
  x: number;
  z: number;
  /** Half-extent along x: where pipes attach. */
  hx: number;
}

export interface BusGeometry {
  /** The bus beam and its stubs, drawn beneath everything. Null if the architecture has none. */
  bus: SceneObject | null;
  /** The hexagonal floor under the core, with the dashed ring painted on it. */
  slab: SceneObject;
  ring: Vec3[];
  /** Everything else, depth-sorted by the renderer every frame. */
  solids: SceneObject[];
  /** The pickable subset of `solids`/`bus`, keyed by node id. */
  byNode: Map<string, SceneObject>;
  /** routes[sourceIndex][sinkIndex] lists the alternatives between that pair. */
  routes: Route[][][];
  /** |x| of the ports, where packets flare. */
  portXs: number[];
  /** x ranges over which a packet shifts from the inbound to the outbound colour. */
  colorRamp: { inFrom: number; inTo: number; outFrom: number; outTo: number };
  /** Distance from the target the camera needs to see everything, at zoom 1. */
  extent: { halfWidth: number };
  /** Height above the floor the camera should look at. */
  targetY: number;
}

const gauss = (d: number, sigma: number): number => Math.exp(-((d / sigma) ** 2));

export function buildGeometry(arch: Architecture, layout: Layout = DEFAULT_LAYOUT): BusGeometry {
  validateArchitecture(arch);
  const { pipeY, pipeWidth: pw, laneGap, blockX, portX, coreGap, busY } = layout;

  /* placement */
  const placed = new Map<string, Placement>();
  const stack = (stage: ArchNode["stage"], x: number, hx: number): Placement[] => {
    const list = arch.nodes.filter((n) => n.stage === stage);
    return list.map((node, i) => {
      const p: Placement = { node, x, z: (i - (list.length - 1) / 2) * laneGap, hx };
      placed.set(node.id, p);
      return p;
    });
  };
  const sources = stack("source", -blockX, 1);
  const sinks = stack("sink", blockX, 1);
  stack("inbound-port", -portX, 0);
  const outPorts = stack("outbound-port", portX, 0);
  const coreNodes = arch.nodes.filter((n) => n.stage === "core");
  for (const [k, node] of coreNodes.entries()) {
    placed.set(node.id, {
      node,
      x: (k - (coreNodes.length - 1) / 2) * coreGap,
      z: 0,
      hx: node.role === "domain" ? 1.05 : 0.6,
    });
  }
  const busNode = arch.nodes.find((n) => n.stage === "bus");
  if (busNode) placed.set(busNode.id, { node: busNode, x: 0, z: 0, hx: 0 });

  const at = (id: string): Placement => placed.get(id)!;
  const isBus = (p: Placement): boolean => p.node.stage === "bus";
  const outPoint = (p: Placement): Vec3 => [p.x + p.hx, pipeY, p.z];
  const inPoint = (p: Placement): Vec3 => [p.x - p.hx, pipeY, p.z];
  const centre = (p: Placement): Vec3 => [p.x, pipeY, p.z];

  /** The jog a pipe makes when its two ends sit at different z: halfway along x. */
  const elbows = (a: Placement, b: Placement): Vec3[] => {
    if (Math.abs(a.z - b.z) < 1e-6) return [];
    const jx = (outPoint(a)[0] + inPoint(b)[0]) / 2;
    return [
      [jx, pipeY, a.z],
      [jx, pipeY, b.z],
    ];
  };

  /* solids */
  const solids: SceneObject[] = [];
  const byNode = new Map<string, SceneObject>();
  const register = (obj: SceneObject): SceneObject => {
    if (obj.nodeId) byNode.set(obj.nodeId, obj);
    return obj;
  };
  const sortAt = (a: Vec3): Vec3 => [a[0], a[1] * 0.4, a[2]];

  const blockObject = (p: Placement): SceneObject => {
    const { x, z } = p;
    return register({
      nodeId: p.node.id,
      tone: p.node.tone,
      fill: 0.13,
      edge: 0.95,
      occluder: 0.75,
      // a block plus a small chip on top, for texture
      prisms: [box(x - 1, x + 1, 0, 1.4, z - 1.1, z + 1.1), box(x - 0.45, x + 0.45, 1.4, 1.62, z - 0.45, z + 0.45)],
      anchor: [x, 1.9, z],
      label: p.node.short,
      labelRank: 1,
      sortPoint: sortAt([x, 1.9, z]),
    });
  };
  // An open frame the pipe passes through.
  const gate = (x: number, z: number): Prism[] => [
    box(x - 0.2, x + 0.2, 0, 1.8, z - 1.25, z - 1),
    box(x - 0.2, x + 0.2, 0, 1.8, z + 1, z + 1.25),
    box(x - 0.2, x + 0.2, 1.55, 1.8, z - 1, z + 1),
    box(x - 0.2, x + 0.2, 0, 0.25, z - 1, z + 1),
  ];
  const portObject = (p: Placement): SceneObject =>
    register({
      nodeId: p.node.id,
      tone: p.node.tone,
      fill: 0.12,
      edge: 0.95,
      occluder: 0.6,
      prisms: gate(p.x, p.z),
      anchor: [p.x, 2.15, p.z],
      label: p.node.short,
      labelRank: 2,
      sortPoint: sortAt([p.x, 2.15, p.z]),
      pulse: (x, y) => gauss(x - p.x, 0.9) * (y > 0.2 ? 1 : 0),
    });
  const coreObject = (p: Placement): SceneObject => {
    const domain = p.node.role === "domain";
    const top = domain ? 3.25 : 1.95;
    return register({
      nodeId: p.node.id,
      tone: p.node.tone,
      fill: domain ? 0.15 : 0.14,
      edge: domain ? 1 : 0.95,
      occluder: 0.75,
      prisms: domain
        ? [hex(p.x, 0, 1.05, 0.15, 2.5), hex(p.x, 0, 0.6, 2.5, 2.85)]
        : [box(p.x - 0.6, p.x + 0.6, 0.15, 1.5, -0.9, 0.9)],
      anchor: [p.x, top, 0],
      label: p.node.short,
      labelRank: domain ? 0 : 3,
      sortPoint: sortAt([p.x, top, 0]),
      pulse: (x, y) => gauss(x - p.x, domain ? 0.9 : 0.8) * (y > (domain ? 0.2 : -0.2) ? 1 : 0),
    });
  };

  // Pipes: one object per colour family, built from the links. Links that touch the bus
  // are drawn by the bus itself (its stubs), so they are skipped here.
  const pipeBoxes = new Map<ArchTone, Prism[]>();
  const pipeSegment = (tone: ArchTone, a: Vec3, b: Vec3): void => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-6) return;
    const list = pipeBoxes.get(tone) ?? [];
    list.push(
      box(
        Math.min(a[0], b[0]) - pw / 2,
        Math.max(a[0], b[0]) + pw / 2,
        Math.min(a[1], b[1]) - pw / 2,
        Math.max(a[1], b[1]) + pw / 2,
        Math.min(a[2], b[2]) - pw / 2,
        Math.max(a[2], b[2]) + pw / 2,
      ),
    );
    pipeBoxes.set(tone, list);
  };
  for (const link of arch.links) {
    const a = at(link.from);
    const b = at(link.to);
    if (isBus(a) || isBus(b)) continue;
    const bothCore = a.node.stage === "core" && b.node.stage === "core";
    const tone: ArchTone = bothCore ? "core" : a.node.tone !== "port" ? a.node.tone : b.node.tone;
    const pts: Vec3[] = [outPoint(a), ...elbows(a, b), inPoint(b)];
    for (let i = 1; i < pts.length; i++) pipeSegment(tone, pts[i - 1]!, pts[i]!);
  }
  const pipeObjects: SceneObject[] = [];
  for (const [tone, prisms] of pipeBoxes) {
    pipeObjects.push({
      nodeId: null,
      tone,
      prisms,
      fill: 0.05,
      edge: 0.5,
      occluder: 0,
      anchor: null,
      label: null,
      labelRank: 9,
      sortPoint: prisms[0]!.verts[0]!,
    });
  }

  // The bus: a beam under the floor with a stub up to every node linked to it.
  let bus: SceneObject | null = null;
  let busHalf = 0;
  if (busNode) {
    const attached = arch.links
      .filter((l) => l.from === busNode.id || l.to === busNode.id)
      .map((l) => at(l.from === busNode.id ? l.to : l.from));
    const xs = attached.map((p) => p.x);
    busHalf = Math.max(0, ...xs.map(Math.abs)) + 1;
    const lo = xs.length ? Math.min(...xs) - 1 : -busHalf;
    const hi = xs.length ? Math.max(...xs) + 1 : busHalf;
    bus = register({
      nodeId: busNode.id,
      tone: busNode.tone,
      fill: 0.1,
      edge: 0.95,
      occluder: 0,
      prisms: [
        box(lo, hi, busY - 0.27, busY + 0.27, -0.27, 0.27),
        ...xs.map((x) => box(x - 0.17, x + 0.17, busY, 0.15, -0.17, 0.17)),
      ],
      anchor: [0, busY - 0.3, 0],
      label: busNode.short,
      labelRank: 4,
      sortPoint: sortAt([0, busY - 0.3, 0]),
      pulse: (x, y) => (y < -0.3 && x >= lo - 0.1 && x <= hi + 0.1 ? 1 : 0),
    });
  }

  for (const p of [...sources, ...sinks]) solids.push(blockObject(p));
  for (const p of placed.values()) {
    if (p.node.stage === "inbound-port" || p.node.stage === "outbound-port") solids.push(portObject(p));
    else if (p.node.stage === "core") solids.push(coreObject(p));
  }
  solids.push(...pipeObjects);

  const slabRadius = Math.max(4.2, ((coreNodes.length - 1) / 2) * coreGap + 1.7);
  const slab: SceneObject = {
    nodeId: null,
    tone: "floor",
    prisms: [hex(0, 0, slabRadius, 0, 0.15)],
    fill: 0.05,
    edge: 0.55,
    occluder: 0.6,
    anchor: null,
    label: null,
    labelRank: 9,
    sortPoint: [0, 0, 0],
  };
  const ring: Vec3[] = Array.from({ length: 7 }, (_, i): Vec3 => {
    const a = (i * Math.PI) / 3;
    return [(slabRadius - 0.45) * Math.cos(a), 0.16, (slabRadius - 0.45) * Math.sin(a)];
  });

  /* routes: every simple path from a source to a sink, found by walking the links */
  const next = new Map<string, string[]>();
  for (const l of arch.links) next.set(l.from, [...(next.get(l.from) ?? []), l.to]);

  const pathsFrom = (start: string, goal: string): Placement[][] => {
    const found: Placement[][] = [];
    const walk = (id: string, trail: Placement[]): void => {
      if (id === goal) {
        found.push(trail);
        return;
      }
      for (const n of next.get(id) ?? []) {
        if (!trail.some((p) => p.node.id === n)) walk(n, [...trail, at(n)]);
      }
    };
    walk(start, [at(start)]);
    return found;
  };

  const buildRoute = (path: Placement[]): Route => {
    const pts: Vec3[] = [outPoint(path[0]!)];
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1]!;
      const cur = path[i]!;
      const last = i === path.length - 1;
      if (isBus(cur)) {
        pts.push([prev.x, busY, 0]); // drop down the stub
      } else if (isBus(prev)) {
        pts.push([cur.x, busY, 0]); // along the beam, then up the next stub
        pts.push(last ? inPoint(cur) : centre(cur));
      } else {
        pts.push(...elbows(prev, cur));
        pts.push(last ? inPoint(cur) : centre(cur));
      }
    }
    const cum = [0];
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1]!;
      const b = pts[k]!;
      cum.push(cum[k - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    }
    return {
      points: pts,
      cum,
      length: cum[cum.length - 1]!,
      viaBus: path.some(isBus),
      nodeIds: path.map((p) => p.node.id),
    };
  };

  const routes = sources.map((s) => sinks.map((k) => pathsFrom(s.node.id, k.node.id).map(buildRoute)));

  const inGate = Math.min(
    ...[...placed.values()].filter((p) => p.node.stage === "inbound-port").map((p) => p.x),
    -portX,
  );
  const outGate = outPorts[0]?.x ?? portX;
  const coreEdge = Math.max(0, ...coreNodes.map((n) => Math.abs(at(n.id).x)));

  return {
    bus,
    slab,
    ring,
    solids,
    byNode,
    routes,
    portXs: [...placed.values()].filter((p) => p.node.stage.endsWith("port")).map((p) => p.x),
    colorRamp: { inFrom: inGate + 0.6, inTo: -coreEdge + 0.5, outFrom: coreEdge - 0.5, outTo: outGate - 0.6 },
    extent: { halfWidth: blockX + 1 },
    targetY: 0.6,
  };
}
