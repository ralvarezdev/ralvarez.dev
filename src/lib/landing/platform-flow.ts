/**
 * Pure topology model for the interactive platform architecture diagram on the
 * landing page. Every node and edge comes from src/content/projects/*.md; no
 * DOM access or invented services.
 */

export type FlowTone = "accent" | "accent-2" | "accent-3" | "success" | "warn";

export interface PlatformLane {
  readonly lane: 1 | 2 | 3 | 4;
  readonly index: string;
  readonly label: string;
  readonly x: number;
  readonly w: number;
}

export interface PlatformNode {
  readonly id: string;
  readonly lane: 1 | 2 | 3 | 4;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title: string;
  readonly sub: string;
  readonly tag: string;
  readonly tone: FlowTone;
  readonly desc: string;
  readonly href?: string;
}

export interface PlatformEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly label: string;
  readonly tone: FlowTone;
  readonly dur: number;
  readonly delay: number;
}

export interface PlatformScenario {
  readonly id: string;
  readonly label: string;
  readonly summary: string;
  readonly steps: readonly string[];
  readonly nodes: readonly string[];
  readonly edges: readonly string[];
}

export const FLOW_W = 1040;
export const FLOW_H = 460;

export const PLATFORM_LANES: readonly PlatformLane[] = [
  { lane: 1, index: "01", label: "Surfaces", x: 28, w: 176 },
  { lane: 2, index: "02", label: "Apps & tools", x: 284, w: 196 },
  { lane: 3, index: "03", label: "Shared platform", x: 564, w: 196 },
  { lane: 4, index: "04", label: "Backbone & delivery", x: 844, w: 168 },
];

export const PLATFORM_NODES: readonly PlatformNode[] = [
  {
    id: "web",
    lane: 1,
    x: 28,
    y: 64,
    w: 176,
    h: 66,
    title: "Web UIs",
    sub: "React · TypeScript",
    tag: "SPA / portal",
    tone: "accent-3",
    desc: "Embedded React/TypeScript SPAs and portal views served directly over app APIs.",
  },
  {
    id: "android",
    lane: 1,
    x: 28,
    y: 158,
    w: 176,
    h: 66,
    title: "Android",
    sub: "Kotlin clients",
    tag: "mobile",
    tone: "accent-2",
    desc: "Kotlin Android clients talking to the personal finance and workout Go backends.",
  },
  {
    id: "agents",
    lane: 1,
    x: 28,
    y: 252,
    w: 176,
    h: 66,
    title: "AI Agents",
    sub: "MCP clients",
    tag: "stdio / HTTP",
    tone: "accent",
    desc: "MCP clients sending structured JSON calls to personal apps and the unified portal.",
  },
  {
    id: "git",
    lane: 1,
    x: 28,
    y: 346,
    w: 176,
    h: 66,
    title: "Git repos",
    sub: "Markdown items",
    tag: "per-file state",
    tone: "warn",
    desc: "Repository directories encode pending, active, and done backlog state with git timestamps.",
  },
  {
    id: "ralvafi",
    lane: 2,
    x: 284,
    y: 64,
    w: 196,
    h: 66,
    title: "ralvafi",
    sub: "Go · REST · gRPC · MCP",
    tag: "finance",
    tone: "accent",
    desc: "Hexagonal/DDD personal finance app embedding its React SPA and sharing one Go domain core.",
    href: "/projects/ralvafi",
  },
  {
    id: "ralvagym",
    lane: 2,
    x: 284,
    y: 158,
    w: 196,
    h: 66,
    title: "ralvagym",
    sub: "Go · SQLc · analytics",
    tag: "training",
    tone: "accent-2",
    desc: "Workout tracker accepting structured MCP JSON with deterministic training trend analytics.",
    href: "/projects/ralvagym",
  },
  {
    id: "ralvadocket",
    lane: 2,
    x: 284,
    y: 252,
    w: 196,
    h: 66,
    title: "ralvadocket",
    sub: "Go · mirror + notes",
    tag: "portal",
    tone: "accent-3",
    desc: "Unified portal pairing a read-only backlog mirror schema with authoritative daily notes and remote MCP.",
    href: "/projects/ralvadocket",
  },
  {
    id: "ralvabacklog",
    lane: 2,
    x: 284,
    y: 346,
    w: 196,
    h: 66,
    title: "ralvabacklog",
    sub: "rbg CLI · local MCP",
    tag: "SQLite",
    tone: "warn",
    desc: "Cobra/BubbleTea CLI and local stdio MCP write path managing git backlogs and pushing portal snapshots.",
    href: "/projects/ralvabacklog",
  },
  {
    id: "ralvapass",
    lane: 3,
    x: 564,
    y: 102,
    w: 196,
    h: 98,
    title: "ralvapass",
    sub: "Passkeys · PATs · JWKS",
    tag: "Connect · gRPC · REST",
    tone: "accent",
    desc: "Single Go identity service managing user pools, sessions, passkeys, PATs, RBAC, and JWKS on one port.",
    href: "/projects/ralvapass",
  },
  {
    id: "ralvasend",
    lane: 3,
    x: 564,
    y: 256,
    w: 196,
    h: 98,
    title: "ralvasend",
    sub: "Outbox · idempotent",
    tag: "Connect · gRPC",
    tone: "success",
    desc: "Delivery-only notification service handling idempotent SMTP email and Web Push over a transactional outbox.",
    href: "/projects/ralvasend",
  },
  {
    id: "pg",
    lane: 4,
    x: 844,
    y: 78,
    w: 168,
    h: 74,
    title: "PostgreSQL",
    sub: "schemas & outbox",
    tag: "primary store",
    tone: "accent",
    desc: "Relational backing store for identity pools, RBAC state, mirror/notes schemas, and the transactional outbox.",
  },
  {
    id: "nats",
    lane: 4,
    x: 844,
    y: 190,
    w: 168,
    h: 74,
    title: "NATS",
    sub: "async messaging",
    tag: "event bus",
    tone: "accent-2",
    desc: "Event bus used by identity and optionally by the notification delivery service.",
  },
  {
    id: "delivery",
    lane: 4,
    x: 844,
    y: 302,
    w: 168,
    h: 74,
    title: "Email & Push",
    sub: "SMTP · Web Push",
    tag: "delivery edge",
    tone: "success",
    desc: "External SMTP email and browser Web Push dispatch with retries managed by ralvasend.",
  },
];

export const PLATFORM_EDGES: readonly PlatformEdge[] = [
  { id: "e-web-fi", from: "web", to: "ralvafi", label: "REST", tone: "accent-3", dur: 2.6, delay: 0.0 },
  { id: "e-and-fi", from: "android", to: "ralvafi", label: "gRPC", tone: "accent-2", dur: 2.9, delay: 0.5 },
  { id: "e-and-gym", from: "android", to: "ralvagym", label: "gRPC", tone: "accent-2", dur: 2.5, delay: 0.9 },
  { id: "e-ag-fi", from: "agents", to: "ralvafi", label: "MCP", tone: "accent", dur: 3.1, delay: 0.2 },
  { id: "e-ag-gym", from: "agents", to: "ralvagym", label: "MCP", tone: "accent", dur: 2.7, delay: 1.1 },
  { id: "e-web-doc", from: "web", to: "ralvadocket", label: "Connect", tone: "accent-3", dur: 3.2, delay: 0.7 },
  { id: "e-ag-doc", from: "agents", to: "ralvadocket", label: "remote MCP", tone: "accent", dur: 2.4, delay: 0.3 },
  { id: "e-git-rbg", from: "git", to: "ralvabacklog", label: "git files", tone: "warn", dur: 2.8, delay: 0.4 },
  { id: "e-rbg-doc", from: "ralvabacklog", to: "ralvadocket", label: "snapshots", tone: "warn", dur: 2.2, delay: 0.8 },
  { id: "e-fi-pass", from: "ralvafi", to: "ralvapass", label: "JWKS", tone: "accent", dur: 2.5, delay: 0.2 },
  { id: "e-gym-pass", from: "ralvagym", to: "ralvapass", label: "JWKS", tone: "accent-2", dur: 2.8, delay: 0.6 },
  { id: "e-doc-pass", from: "ralvadocket", to: "ralvapass", label: "sign-in", tone: "accent-3", dur: 3.0, delay: 1.0 },
  { id: "e-fi-send", from: "ralvafi", to: "ralvasend", label: "Connect", tone: "success", dur: 3.3, delay: 0.3 },
  { id: "e-gym-send", from: "ralvagym", to: "ralvasend", label: "gRPC", tone: "success", dur: 2.9, delay: 1.2 },
  { id: "e-pass-send", from: "ralvapass", to: "ralvasend", label: "Connect", tone: "success", dur: 2.3, delay: 0.5 },
  { id: "e-pass-pg", from: "ralvapass", to: "pg", label: "pools", tone: "accent", dur: 2.4, delay: 0.1 },
  { id: "e-pass-nats", from: "ralvapass", to: "nats", label: "events", tone: "accent-2", dur: 2.7, delay: 0.8 },
  { id: "e-send-pg", from: "ralvasend", to: "pg", label: "outbox", tone: "success", dur: 3.1, delay: 0.4 },
  { id: "e-send-nats", from: "ralvasend", to: "nats", label: "optional", tone: "accent-2", dur: 3.4, delay: 0.9 },
  { id: "e-send-del", from: "ralvasend", to: "delivery", label: "SMTP / Push", tone: "success", dur: 2.6, delay: 0.2 },
];

export const PLATFORM_SCENARIOS: readonly PlatformScenario[] = [
  {
    id: "all",
    label: "All flows",
    summary:
      "Illustrative topology connecting surfaces, personal Go apps, shared identity and delivery services, and backing infrastructure.",
    steps: ["01 Surfaces", "02 Apps & tools", "03 Shared platform", "04 Backbone & delivery"],
    nodes: PLATFORM_NODES.map((n) => n.id),
    edges: PLATFORM_EDGES.map((e) => e.id),
  },
  {
    id: "identity",
    label: "Identity & JWKS",
    summary:
      "Apps share one account authority: ralvapass manages passkeys, PATs, RBAC, and JWKS over Connect, gRPC, and REST on one port.",
    steps: ["Apps call ralvapass", "JWKS & RBAC verified", "Pools persisted in PostgreSQL", "Events published to NATS"],
    nodes: ["ralvafi", "ralvagym", "ralvadocket", "ralvapass", "pg", "nats"],
    edges: ["e-fi-pass", "e-gym-pass", "e-doc-pass", "e-pass-pg", "e-pass-nats"],
  },
  {
    id: "mcp",
    label: "Agent MCP loop",
    summary:
      "MCP clients send structured JSON to ralvafi, ralvagym, and ralvadocket instead of scraping UI forms or free text.",
    steps: ["AI agents invoke MCP", "Apps enforce domain rules", "Shared sign-in via ralvapass"],
    nodes: ["agents", "ralvafi", "ralvagym", "ralvadocket", "ralvapass"],
    edges: ["e-ag-fi", "e-ag-gym", "e-ag-doc", "e-fi-pass", "e-gym-pass", "e-doc-pass"],
  },
  {
    id: "delivery",
    label: "Outbox delivery",
    summary:
      "Callers decide policy; ralvasend handles idempotent email and Web Push delivery backed by PostgreSQL outbox and optional NATS.",
    steps: ["Callers send via Connect/gRPC", "Written to outbox", "Optional NATS dispatch", "SMTP & Web Push"],
    nodes: ["ralvafi", "ralvagym", "ralvapass", "ralvasend", "pg", "nats", "delivery"],
    edges: ["e-fi-send", "e-gym-send", "e-pass-send", "e-send-pg", "e-send-nats", "e-send-del"],
  },
  {
    id: "backlog",
    label: "Git backlog sync",
    summary:
      "Markdown files in git remain canonical; ralvabacklog owns the write path and pushes mirror snapshots into ralvadocket.",
    steps: [
      "Markdown state in git",
      "rbg CLI / stdio MCP write path",
      "Snapshots pushed to portal",
      "Web & remote MCP read",
    ],
    nodes: ["git", "ralvabacklog", "ralvadocket", "web", "agents"],
    edges: ["e-git-rbg", "e-rbg-doc", "e-web-doc", "e-ag-doc"],
  },
];

const NODE_MAP = new Map<string, PlatformNode>(PLATFORM_NODES.map((n) => [n.id, n]));

export function nodeById(id: string): PlatformNode | undefined {
  return NODE_MAP.get(id);
}

/** Smooth cubic Bezier path across lanes, or vertical edge within one lane. */
export function edgePath(from: PlatformNode, to: PlatformNode): string {
  if (from.lane === to.lane) {
    const cx = from.x + from.w / 2;
    const startY = to.y < from.y ? from.y : from.y + from.h;
    const endY = to.y < from.y ? to.y + to.h : to.y;
    return `M ${cx} ${startY} L ${cx} ${endY}`;
  }

  const forward = from.x < to.x;
  const x1 = forward ? from.x + from.w : from.x;
  const x2 = forward ? to.x : to.x + to.w;
  const y1 = from.y + from.h / 2;
  const y2 = to.y + to.h / 2;
  const dx = Math.max(32, Math.abs(x2 - x1) * 0.5);
  const c1x = forward ? x1 + dx : x1 - dx;
  const c2x = forward ? x2 - dx : x2 + dx;
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
}

/** Returns the node itself, all adjacent node IDs, and all incident edge IDs. */
export function connectedTo(nodeId: string): { nodes: string[]; edges: string[] } {
  const nodes = new Set<string>([nodeId]);
  const edges: string[] = [];
  for (const e of PLATFORM_EDGES) {
    if (e.from === nodeId || e.to === nodeId) {
      edges.push(e.id);
      nodes.add(e.from);
      nodes.add(e.to);
    }
  }
  return { nodes: [...nodes], edges };
}

/** Serialized scenario/node adjacency payload consumed by PlatformFlow's script. */
export function buildPlatformClientData(): string {
  return JSON.stringify({
    s: Object.fromEntries(PLATFORM_SCENARIOS.map((sc) => [sc.id, [sc.summary, sc.steps, sc.nodes, sc.edges]])),
    n: Object.fromEntries(
      PLATFORM_NODES.map((n) => {
        const rel = connectedTo(n.id);
        return [n.id, [n.title, n.desc, n.href ?? "", rel.nodes, rel.edges]];
      }),
    ),
  });
}

export interface RenderedPlatformEdge extends PlatformEdge {
  d: string;
}

export function buildRenderedEdges(): RenderedPlatformEdge[] {
  return PLATFORM_EDGES.flatMap((edge) => {
    const from = nodeById(edge.from);
    const to = nodeById(edge.to);
    if (!from || !to) return [];
    return [{ ...edge, d: edgePath(from, to) }];
  });
}

export interface PlatformLaneGroup extends PlatformLane {
  nodes: PlatformNode[];
}

export function buildLaneGroups(): PlatformLaneGroup[] {
  return PLATFORM_LANES.map((lane) => ({
    ...lane,
    nodes: PLATFORM_NODES.filter((n) => n.lane === lane.lane),
  }));
}

const MOBILE_BRIDGE_CENTER_X = 130;
const MOBILE_BRIDGE_START_X = 34;
const MOBILE_BRIDGE_SPAN_X = 192;

const bridgeAnchorX = (index: number, count: number): number =>
  count <= 1
    ? MOBILE_BRIDGE_CENTER_X
    : Math.round(MOBILE_BRIDGE_START_X + (index / (count - 1)) * MOBILE_BRIDGE_SPAN_X);

export function buildLaneBridge(targetLane: 2 | 3 | 4, groups: readonly PlatformLaneGroup[] = buildLaneGroups()) {
  const prevNodes = groups.find((g) => g.lane === targetLane - 1)?.nodes ?? [];
  const nextNodes = groups.find((g) => g.lane === targetLane)?.nodes ?? [];
  const prevIdx = new Map(prevNodes.map((n, i) => [n.id, i]));
  const nextIdx = new Map(nextNodes.map((n, i) => [n.id, i]));
  return PLATFORM_EDGES.flatMap((edge) => {
    const fi = prevIdx.get(edge.from);
    const ti = nextIdx.get(edge.to);
    if (fi === undefined || ti === undefined) return [];
    const x1 = bridgeAnchorX(fi, prevNodes.length);
    const x2 = bridgeAnchorX(ti, nextNodes.length);
    return [{ ...edge, d: `M ${x1} 2 C ${x1} 22, ${x2} 22, ${x2} 41` }];
  });
}
