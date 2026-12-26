/**
 * Live ASCII schematic previews rendered inside Home's Pane 1 (`// hex.core`)
 * when a visitor selects or hovers a project row in Pane 2.
 *
 * Pure grid writes using `CLS` colour indices from solid3d.ts so every theme
 * palette applies automatically via CSS, with zero DOM access and zero runtime
 * dependencies. Every preview caption stays explicitly labelled "illustrative".
 */

import { CLS, type Grid } from "./solid3d";

export type FigureMode = "hex" | "ralvaskills" | "vtitan" | "klevor";

export interface PreviewLegendItem {
  readonly mark: string;
  readonly cls: string;
  readonly name: string;
  readonly desc: string;
}

export interface FigureMeta {
  readonly title: string;
  readonly badge: string;
  readonly caption: string;
  readonly legend: readonly PreviewLegendItem[];
}

export const FIGURE_META: Readonly<Record<FigureMode, FigureMeta>> = {
  hex: {
    title: "hex.core",
    badge: "schematic",
    caption: "core · ports · adapters — illustrative",
    legend: [
      { mark: ":::", cls: "mk-adapters", name: "adapters", desc: "the outer hexagon: protocols and I/O" },
      { mark: "·O·", cls: "mk-ports", name: "ports", desc: "the interfaces the core exposes" },
      { mark: "###", cls: "mk-core", name: "core", desc: "the domain logic, lit from two sides" },
      { mark: "·*·", cls: "mk-packet", name: "traffic", desc: "packets crossing a port (schematic)" },
    ],
  },
  ralvaskills: {
    title: "ralvaskills",
    badge: "pipeline",
    caption: "registry · rsk · machines — illustrative",
    legend: [
      { mark: "[+]", cls: "mk-adapters", name: "registry", desc: "versioned skills catalog" },
      { mark: "rsk", cls: "mk-core", name: "cli + mcp", desc: "caches, pins and suggests" },
      { mark: "·*·", cls: "mk-packet", name: "sync", desc: "packets pushed to local dirs" },
      { mark: ">>>", cls: "mk-ports", name: "targets", desc: "claude & opencode skill dirs" },
    ],
  },
  vtitan: {
    title: "vtitan",
    badge: "vision",
    caption: "camera · yolo · pillars — illustrative",
    legend: [
      { mark: "/ \\", cls: "mk-ports", name: "corridor", desc: "perspective course bounds" },
      { mark: "[R]", cls: "mk-packet", name: "red", desc: "pillar detection reticle" },
      { mark: "[G]", cls: "mk-adapters", name: "green", desc: "pillar detection reticle" },
      { mark: "+++", cls: "mk-core", name: "autonomy", desc: "python + go control loop" },
    ],
  },
  klevor: {
    title: "klevor",
    badge: "lidar",
    caption: "rplidar · 360° scan — illustrative",
    legend: [
      { mark: "---", cls: "mk-ports", name: "beam", desc: "rotating polar scan sweep" },
      { mark: "###", cls: "mk-adapters", name: "walls", desc: "arena boundary returns" },
      { mark: "●", cls: "mk-packet", name: "pillars", desc: "detected obstacle blips" },
      { mark: "[P]", cls: "mk-core", name: "parking", desc: "target slot marker" },
    ],
  },
};

export function isFigureMode(v: string | null | undefined): v is FigureMode {
  return v === "hex" || v === "ralvaskills" || v === "vtitan" || v === "klevor";
}

function clear(g: Grid): void {
  g.ch.fill(32);
  g.cls.fill(CLS.none);
  g.depth.fill(1e9);
}

function put(g: Grid, x: number, y: number, ch: string, cls: number): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= g.cols || iy < 0 || iy >= g.rows) return;
  const idx = iy * g.cols + ix;
  g.ch[idx] = ch.charCodeAt(0);
  g.cls[idx] = cls;
}

function writeText(g: Grid, x: number, y: number, text: string, cls: number): void {
  for (let i = 0; i < text.length; i++) put(g, x + i, y, text[i]!, cls);
}

function drawBox(g: Grid, x: number, y: number, w: number, h: number, cls: number, label?: string): void {
  const x1 = x + w - 1;
  const y1 = y + h - 1;
  put(g, x, y, "+", cls);
  put(g, x1, y, "+", cls);
  put(g, x, y1, "+", cls);
  put(g, x1, y1, "+", cls);
  for (let i = x + 1; i < x1; i++) {
    put(g, i, y, "-", cls);
    put(g, i, y1, "-", cls);
  }
  for (let j = y + 1; j < y1; j++) {
    put(g, x, j, "|", cls);
    put(g, x1, j, "|", cls);
  }
  if (label && w > 2) {
    const trimmed = label.slice(0, w - 2);
    writeText(g, x + Math.floor((w - trimmed.length) / 2), y + Math.floor(h / 2), trimmed, CLS.coreSpec);
  }
}

function drawPipeline(g: Grid, t: number): string {
  const w = g.cols;
  const h = g.rows;
  const midY = Math.floor(h / 2);
  const bw = Math.max(9, Math.min(14, Math.floor((w - 10) / 3)));
  const gap = Math.max(2, Math.floor((w - bw * 3) / 4));
  const x0 = gap;
  const x1 = x0 + bw + gap;
  const x2 = x1 + bw + gap;

  const boxH = Math.max(5, Math.min(7, h - 8));
  const topY = Math.max(1, midY - Math.floor(boxH / 2));

  // Faint background dot grid
  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 4) put(g, x, y, ".", CLS.seam);
  }

  // Stage boxes
  drawBox(g, x0, topY, bw, boxH, CLS.port, "REGISTRY");
  drawBox(g, x1, Math.max(1, midY - 4), bw, 4, CLS.edgeFront, "rsk CLI");
  drawBox(g, x1, midY + 1, bw, 4, CLS.rim, "rsk MCP");

  drawBox(g, x2, Math.max(1, midY - 4), bw, 4, CLS.coreMid, ".claude");
  drawBox(g, x2, midY + 1, bw, 4, CLS.coreMid, "opencode");

  // Links and animated packets
  const linkY1 = midY - 2;
  const linkY2 = midY + 2;
  for (let x = x0 + bw; x < x1; x++) {
    put(g, x, linkY1, "-", CLS.edgeBack);
    put(g, x, linkY2, "-", CLS.edgeBack);
  }
  for (let x = x1 + bw; x < x2; x++) {
    put(g, x, linkY1, "-", CLS.edgeBack);
    put(g, x, linkY2, "-", CLS.edgeBack);
  }

  const p1 = (t * 0.9) % 1;
  const p2 = (t * 0.9 + 0.45) % 1;
  const span1 = Math.max(1, x1 - (x0 + bw));
  const span2 = Math.max(1, x2 - (x1 + bw));
  put(g, x0 + bw + Math.floor(p1 * span1), linkY1, "*", CLS.packet);
  put(g, x0 + bw + Math.floor(p2 * span1), linkY2, "*", CLS.packet);
  put(g, x1 + bw + Math.floor(p2 * span2), linkY1, "*", CLS.packet);
  put(g, x1 + bw + Math.floor(p1 * span2), linkY2, "*", CLS.packet);

  // Sync progress meter
  const barW = Math.min(28, Math.max(12, w - 6));
  const barX = Math.floor((w - barW) / 2);
  const barY = Math.min(h - 2, Math.max(topY + boxH + 1, midY + 6));
  const fill = Math.floor((((t * 0.35) % 1) + 1e-3) * barW);
  const bar = `[${"=".repeat(fill)}${"·".repeat(Math.max(0, barW - fill))}]`;
  writeText(g, barX - 1, barY, bar, CLS.coreLight);

  const hashes = ["v1.12", "v1.16", "v2.04", "v1.08"];
  const tag = hashes[Math.floor(t * 0.8) % hashes.length]!;
  writeText(g, Math.max(1, Math.floor((w - 18) / 2)), Math.max(0, topY - 2), `SYNC ${tag} · PINNED`, CLS.node);
  return `sync ${tag}`;
}

function drawVision(g: Grid, t: number): string {
  const w = g.cols;
  const h = g.rows;
  const horizon = Math.floor(h * 0.3);
  const mid = w / 2;

  // Horizon line
  for (let x = 2; x < w - 2; x++) put(g, x, horizon, "-", CLS.seam);

  // Corridor rails
  const rows = Math.max(2, h - horizon - 2);
  for (let r = 0; r < rows; r++) {
    const f = r / rows;
    const half = 2 + f * (w * 0.42);
    put(g, mid - half, horizon + r, "/", CLS.port);
    put(g, mid + half, horizon + r, "\\", CLS.port);
    if (r % 3 === Math.floor((t * 3) % 3)) {
      for (let x = Math.floor(mid - half + 2); x < Math.ceil(mid + half - 1); x += 3) {
        put(g, x, horizon + r, ".", CLS.edgeBack);
      }
    }
  }

  // Two approaching pillars with lock-on reticles
  const specs = [
    { phase: 0.12, lane: -0.52, red: true },
    { phase: 0.56, lane: 0.55, red: false },
  ];
  let lockedCount = 0;
  for (const s of specs) {
    const f = (t * 0.28 + s.phase) % 1;
    const half = 2 + f * (w * 0.42);
    const cx = Math.round(mid + s.lane * half);
    const baseY = Math.round(horizon + 1 + f * (rows - 2));
    const pw = Math.max(2, Math.round(1 + f * 4));
    const ph = Math.max(2, Math.round(2 + f * (rows * 0.55)));
    const cls = s.red ? CLS.packet : CLS.edgeFront;

    for (let dy = 0; dy < ph; dy++) {
      for (let dx = 0; dx < pw; dx++) {
        put(g, cx - Math.floor(pw / 2) + dx, baseY - dy, s.red ? "▒" : "▓", cls);
      }
    }
    if (f > 0.28) {
      lockedCount++;
      const bx = cx - Math.floor(pw / 2) - 1;
      const by = baseY - ph;
      const bw = pw + 2;
      const bh = ph + 1;
      put(g, bx, by, "┌", CLS.coreSpec);
      put(g, bx + bw - 1, by, "┐", CLS.coreSpec);
      put(g, bx, by + bh, "└", CLS.coreSpec);
      put(g, bx + bw - 1, by + bh, "┘", CLS.coreSpec);
      const label = s.red ? "RED" : "GRN";
      writeText(g, Math.max(1, bx), Math.max(0, by - 1), label, cls);
    }
  }

  writeText(g, 2, 1, "YOLO · CAM", CLS.node);
  writeText(g, Math.max(2, w - 11), 1, `LOCK x${lockedCount}`, CLS.coreSpec);
  return `lock x${lockedCount}`;
}

function drawLidar(g: Grid, t: number): string {
  const w = g.cols;
  const h = g.rows;
  const cx = w / 2;
  const cy = h / 2;
  const aspect = g.lh / Math.max(1, g.cw);
  const rad = Math.min(w * 0.42, h * 0.42 * aspect);

  const sweep = (t * 1.1) % (Math.PI * 2);

  // Arena walls (diamond-ish angled rectangle)
  const corners: Array<[number, number]> = [
    [-0.78, -0.58],
    [0.78, -0.58],
    [0.78, 0.58],
    [-0.78, 0.58],
  ];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i]!;
    const b = corners[(i + 1) % corners.length]!;
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const wx = a[0] + (b[0] - a[0]) * f;
      const wy = a[1] + (b[1] - a[1]) * f;
      const sx = cx + wx * rad;
      const sy = cy + (wy * rad) / aspect;
      const ang = (((Math.atan2(wy, wx) - sweep) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const lit = ang < 1.05 || ang > Math.PI * 2 - 0.2;
      put(g, sx, sy, lit ? "#" : "+", lit ? CLS.edgeFront : CLS.coreDark);
    }
  }

  // Range ring
  for (let k = 0; k < 44; k++) {
    const a = (k / 44) * Math.PI * 2;
    put(g, cx + Math.cos(a) * rad * 0.48, cy + (Math.sin(a) * rad * 0.48) / aspect, "·", CLS.coreDark);
  }

  // Rotating scan beam
  for (let r = 0.08; r <= 0.84; r += 0.045) {
    const sx = cx + Math.cos(sweep) * rad * r;
    const sy = cy + (Math.sin(sweep) * rad * r) / aspect;
    put(g, sx, sy, r > 0.68 ? "*" : "═", r > 0.68 ? CLS.coreSpec : CLS.port);
  }

  // Origin robot mark
  put(g, cx, cy, "@", CLS.coreSpec);

  // Pillar blips & parking slot
  const blips: Array<{ x: number; y: number; ch: string; cls: number }> = [
    { x: -0.45, y: -0.26, ch: "●", cls: CLS.packet },
    { x: 0.42, y: 0.18, ch: "●", cls: CLS.edgeFront },
    { x: 0.12, y: -0.34, ch: "P", cls: CLS.coreLight },
  ];
  for (const b of blips) {
    const sx = cx + b.x * rad;
    const sy = cy + (b.y * rad) / aspect;
    const ang = (((Math.atan2(b.y, b.x) - sweep) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const bright = ang < 1.1;
    put(g, sx, sy, bright ? b.ch : "+", bright ? b.cls : CLS.edgeBack);
  }

  const deg = String(Math.round((sweep * 180) / Math.PI) % 360).padStart(3, "0");
  writeText(g, 2, 1, "RPLIDAR C1", CLS.node);
  writeText(g, Math.max(2, w - 10), 1, `${deg}°`, CLS.coreSpec);
  return `scan ${deg}°`;
}

/** Paint a project preview frame into `g` and return its short readout string. */
export function drawProjectPreview(g: Grid, mode: Exclude<FigureMode, "hex">, t: number): string {
  clear(g);
  if (mode === "ralvaskills") return drawPipeline(g, t);
  if (mode === "vtitan") return drawVision(g, t);
  return drawLidar(g, t);
}
