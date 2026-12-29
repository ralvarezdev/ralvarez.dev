/**
 * Bespoke, domain-shaped SVG architecture diagrams for each project.
 * Every label and relationship comes strictly from src/content/projects/*.md;
 * no DOM access and no invented claims.
 */

export type DiagTone = "accent" | "accent-2" | "accent-3" | "success" | "warn";

export type NodeKind = "card" | "hex" | "db" | "folder" | "bus" | "chip" | "obstacle";

export interface DiagZone {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly label: string;
  readonly tone: DiagTone;
  readonly dashed?: boolean;
  readonly pattern?: "dots" | "warehouse";
}

export interface DiagNode {
  readonly id: string;
  readonly kind: NodeKind;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title: string;
  readonly sub?: string;
  readonly tag?: string;
  readonly tone: DiagTone;
}

export interface DiagPath {
  readonly id: string;
  readonly d: string;
  readonly tone: DiagTone;
  readonly dur: number;
  readonly delay: number;
  readonly label?: string;
  readonly lx?: number;
  readonly ly?: number;
  readonly dashed?: boolean;
  readonly arrow?: boolean;
  readonly packets?: 1 | 2;
  readonly packetKind?: "dot" | "rover";
}

export interface DiagSparkline {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title: string;
  readonly path: string;
  readonly tone: DiagTone;
  readonly dur: number;
  readonly footerLeft: string;
  readonly footerRight: string;
}

export interface ProjectDiagramSpec {
  readonly slug: string;
  readonly title: string;
  readonly kicker: string;
  readonly caption: string;
  readonly ariaLabel: string;
  readonly zones?: readonly DiagZone[];
  readonly nodes: readonly DiagNode[];
  readonly paths: readonly DiagPath[];
  readonly sparkline?: DiagSparkline;
}

export const DIAG_W = 860;
export const DIAG_H = 360;

export const GLYPH_SLUGS = [
  "ralvaskills",
  "klevor",
  "vtitan",
  "identity",
  "uns-platform",
  "ralvafi",
  "ralvagym",
  "ralvapass",
  "ralvasend",
  "ralvadocket",
  "ralvabacklog",
  "wro-fe-2027",
] as const;

export type GlyphSlug = (typeof GLYPH_SLUGS)[number];

const GLYPH_SET = new Set<string>(GLYPH_SLUGS);

export function isGlyphSlug(slug: string): slug is GlyphSlug {
  return GLYPH_SET.has(slug);
}

export type DiagramAdjacency = Record<string, [string, string, string[], string[]]>;

function parseEndpoints(d: string): { sx: number; sy: number; ex: number; ey: number } | null {
  const nums = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  if (nums.length < 4) return null;
  const sx = nums[0];
  const sy = nums[1];
  const ex = nums[nums.length - 2];
  const ey = nums[nums.length - 1];
  if (sx === undefined || sy === undefined || ex === undefined || ey === undefined) return null;
  return { sx, sy, ex, ey };
}

function pointHitsNode(px: number, py: number, node: DiagNode, pad = 12): boolean {
  return px >= node.x - pad && px <= node.x + node.w + pad && py >= node.y - pad && py <= node.y + node.h + pad;
}

/**
 * Computes compact node adjacency ([title, detail, nodeIds, edgeIds]) directly
 * from the SVG path endpoints and node bounding boxes so interactive case-study
 * inspection needs zero hand-duplicated edge maps.
 */
export function buildDiagramAdjacency(spec: ProjectDiagramSpec): DiagramAdjacency {
  const nodeAdj = new Map<string, Set<string>>();
  const edgeAdj = new Map<string, Set<string>>();
  for (const n of spec.nodes) {
    nodeAdj.set(n.id, new Set([n.id]));
    edgeAdj.set(n.id, new Set());
  }

  for (const p of spec.paths) {
    const ep = parseEndpoints(p.d);
    if (!ep) continue;
    const touched = new Set<string>();
    for (const n of spec.nodes) {
      if (pointHitsNode(ep.sx, ep.sy, n) || pointHitsNode(ep.ex, ep.ey, n)) touched.add(n.id);
    }
    for (const nid of touched) {
      edgeAdj.get(nid)?.add(p.id);
      for (const other of touched) nodeAdj.get(nid)?.add(other);
    }
  }

  const out: DiagramAdjacency = {};
  for (const n of spec.nodes) {
    const detail = [n.sub, n.tag].filter(Boolean).join(" · ");
    out[n.id] = [n.title, detail, [...(nodeAdj.get(n.id) ?? [n.id])], [...(edgeAdj.get(n.id) ?? [])]];
  }
  return out;
}

export const PROJECT_DIAGRAMS: Record<string, ProjectDiagramSpec> = {
  ralvaskills: {
    slug: "ralvaskills",
    kicker: "Registry & MCP sync",
    title: "ralvaskills · rsk engine",
    caption:
      "Illustrative architecture: versioned skills flow from the registry through the rsk CLI and MCP into Claude Code and OpenCode directories.",
    ariaLabel:
      "Architecture diagram showing skills registry and project repo connecting into an rsk Go engine zone with rsk CLI and rsk MCP, syncing to ~/.claude/skills and ~/.config/opencode folders.",
    zones: [
      {
        id: "rsk-engine",
        x: 274,
        y: 40,
        w: 280,
        h: 284,
        label: "RSK ENGINE · GO",
        tone: "accent",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "registry",
        kind: "db",
        x: 34,
        y: 78,
        w: 168,
        h: 82,
        title: "skills registry",
        sub: "declared & versioned",
        tone: "accent-3",
      },
      {
        id: "repo",
        kind: "card",
        x: 34,
        y: 212,
        w: 168,
        h: 72,
        title: "project repo",
        sub: "local target",
        tone: "warn",
      },
      {
        id: "cli",
        kind: "card",
        x: 304,
        y: 84,
        w: 220,
        h: 74,
        title: "rsk CLI",
        sub: "caches, versions, shares",
        tag: "Go",
        tone: "accent",
      },
      {
        id: "mcp",
        kind: "hex",
        x: 304,
        y: 198,
        w: 220,
        h: 98,
        title: "rsk MCP",
        sub: "discover · suggest",
        tag: "install",
        tone: "accent-2",
      },
      {
        id: "claude",
        kind: "folder",
        x: 626,
        y: 78,
        w: 200,
        h: 82,
        title: "~/.claude/skills",
        sub: "Claude Code",
        tone: "success",
      },
      {
        id: "opencode",
        kind: "folder",
        x: 626,
        y: 206,
        w: 200,
        h: 82,
        title: "~/.config/opencode",
        sub: "OpenCode",
        tone: "accent-3",
      },
    ],
    paths: [
      {
        id: "reg-cli",
        d: "M 202 120 C 254 120, 254 121, 304 121",
        tone: "accent-3",
        dur: 2.5,
        delay: 0.2,
        label: "pull",
        lx: 252,
        ly: 109,
        arrow: true,
      },
      {
        id: "repo-mcp",
        d: "M 202 248 C 254 248, 254 247, 304 247",
        tone: "warn",
        dur: 2.7,
        delay: 0.6,
        label: "context",
        lx: 252,
        ly: 236,
        arrow: true,
      },
      {
        id: "mcp-cli",
        d: "M 414 198 L 414 158",
        tone: "accent-2",
        dur: 2.0,
        delay: 0.4,
        label: "install",
        lx: 448,
        ly: 180,
        arrow: true,
      },
      {
        id: "cli-claude",
        d: "M 524 114 C 574 114, 576 119, 626 119",
        tone: "success",
        dur: 2.4,
        delay: 0.1,
        label: "sync",
        lx: 576,
        ly: 104,
        arrow: true,
      },
      {
        id: "cli-open",
        d: "M 524 134 C 580 134, 572 244, 626 244",
        tone: "accent-3",
        dur: 3.1,
        delay: 0.8,
        dashed: true,
        arrow: true,
      },
      {
        id: "mcp-claude",
        d: "M 524 234 C 582 234, 574 138, 626 138",
        tone: "accent-2",
        dur: 3.0,
        delay: 1.1,
        dashed: true,
        arrow: true,
      },
      {
        id: "mcp-open",
        d: "M 524 256 C 574 256, 576 258, 626 258",
        tone: "accent-3",
        dur: 2.6,
        delay: 0.5,
        arrow: true,
      },
    ],
  },

  ralvafi: {
    slug: "ralvafi",
    kicker: "Hexagonal Go binary",
    title: "ralvafi · embedded SPA & multi-surface core",
    caption:
      "Illustrative architecture: one hexagonal/DDD Go binary embeds its React/TypeScript SPA and serves REST, gRPC, MCP, and CLI over PostgreSQL and NATS.",
    ariaLabel:
      "Architecture diagram showing Browser, Android, and CLI and Agents entering a single-process Go binary containing an embedded React/TypeScript SPA, a Hexagonal/DDD core, and REST/gRPC/MCP/CLI bus, backed by PostgreSQL and NATS.",
    zones: [
      {
        id: "fi-bin",
        x: 266,
        y: 34,
        w: 316,
        h: 294,
        label: "SINGLE-PROCESS GO BINARY",
        tone: "accent",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "browser",
        kind: "card",
        x: 34,
        y: 62,
        w: 162,
        h: 66,
        title: "Browser",
        sub: "REST client",
        tone: "accent-3",
      },
      {
        id: "android",
        kind: "card",
        x: 34,
        y: 150,
        w: 162,
        h: 66,
        title: "Android",
        sub: "Kotlin · gRPC",
        tone: "accent-2",
      },
      {
        id: "agents",
        kind: "card",
        x: 34,
        y: 238,
        w: 162,
        h: 66,
        title: "CLI & Agents",
        sub: "MCP access",
        tone: "accent",
      },
      {
        id: "spa",
        kind: "chip",
        x: 306,
        y: 66,
        w: 236,
        h: 48,
        title: "Embedded React / TS SPA",
        sub: "served inside binary",
        tone: "accent-3",
      },
      {
        id: "hex",
        kind: "hex",
        x: 298,
        y: 132,
        w: 252,
        h: 102,
        title: "Hexagonal / DDD",
        sub: "bounded contexts",
        tag: "multi-currency",
        tone: "accent",
      },
      {
        id: "ifaces",
        kind: "bus",
        x: 294,
        y: 256,
        w: 260,
        h: 48,
        title: "REST · gRPC · MCP · CLI",
        sub: "shared domain core",
        tone: "accent-2",
      },
      {
        id: "pg",
        kind: "db",
        x: 656,
        y: 80,
        w: 170,
        h: 86,
        title: "PostgreSQL",
        sub: "primary store",
        tone: "accent",
      },
      {
        id: "nats",
        kind: "bus",
        x: 656,
        y: 214,
        w: 170,
        h: 64,
        title: "NATS",
        sub: "event messaging",
        tone: "accent-2",
      },
    ],
    paths: [
      {
        id: "br-spa",
        d: "M 196 95 C 250 95, 250 90, 306 90",
        tone: "accent-3",
        dur: 2.3,
        delay: 0.2,
        label: "HTTP",
        lx: 248,
        ly: 80,
        arrow: true,
      },
      {
        id: "an-hex",
        d: "M 196 183 C 248 183, 248 183, 298 183",
        tone: "accent-2",
        dur: 2.6,
        delay: 0.7,
        label: "gRPC",
        lx: 244,
        ly: 171,
        arrow: true,
      },
      {
        id: "ag-if",
        d: "M 196 271 C 244 271, 246 280, 294 280",
        tone: "accent",
        dur: 2.8,
        delay: 0.4,
        label: "MCP",
        lx: 242,
        ly: 263,
        arrow: true,
      },
      { id: "spa-hex", d: "M 424 114 L 424 132", tone: "accent-3", dur: 1.6, delay: 0.3, arrow: true },
      { id: "if-hex", d: "M 424 256 L 424 234", tone: "accent-2", dur: 1.6, delay: 0.9, arrow: true },
      {
        id: "hex-pg",
        d: "M 550 168 C 602 168, 604 123, 656 123",
        tone: "accent",
        dur: 2.4,
        delay: 0.1,
        label: "SQL",
        lx: 604,
        ly: 132,
        arrow: true,
      },
      {
        id: "hex-nats",
        d: "M 550 198 C 602 198, 604 246, 656 246",
        tone: "accent-2",
        dur: 2.9,
        delay: 0.6,
        label: "events",
        lx: 608,
        ly: 234,
        arrow: true,
      },
    ],
  },

  ralvagym: {
    slug: "ralvagym",
    kicker: "Structured MCP & trend analytics",
    title: "ralvagym · validated logging to pure analytics",
    caption:
      "Illustrative architecture: web, Android, and validated structured JSON MCP calls flow through Go and SQLc into PostgreSQL and deterministic training analytics.",
    ariaLabel:
      "Architecture diagram showing Web and Android clients and validated JSON MCP tools entering a Hexagonal Go API with SQLc and PostgreSQL, feeding a deterministic analytics panel with a progressive overload curve and confidence flags.",
    zones: [
      {
        id: "gym-analytics",
        x: 526,
        y: 36,
        w: 304,
        h: 290,
        label: "DETERMINISTIC ANALYTICS",
        tone: "success",
        dashed: true,
      },
    ],
    sparkline: {
      x: 548,
      y: 72,
      w: 260,
      h: 146,
      title: "Volume & progressive overload",
      path: "M 566 186 C 594 176, 616 154, 646 156 C 676 158, 694 124, 728 122 C 756 120, 772 98, 792 92",
      tone: "success",
      dur: 4.2,
      footerLeft: "plateau detect",
      footerRight: "illustrative curve",
    },
    nodes: [
      {
        id: "clients",
        kind: "card",
        x: 34,
        y: 80,
        w: 172,
        h: 74,
        title: "Web & Android",
        sub: "React · Kotlin",
        tone: "accent-3",
      },
      {
        id: "mcp",
        kind: "card",
        x: 34,
        y: 196,
        w: 172,
        h: 80,
        title: "MCP tools",
        sub: "validated JSON",
        tag: "no free text",
        tone: "accent-2",
      },
      {
        id: "api",
        kind: "hex",
        x: 274,
        y: 74,
        w: 194,
        h: 98,
        title: "Hexagonal Go",
        sub: "REST · gRPC",
        tag: "SQLc",
        tone: "accent",
      },
      {
        id: "pg",
        kind: "db",
        x: 286,
        y: 204,
        w: 170,
        h: 86,
        title: "PostgreSQL",
        sub: "workout logs",
        tone: "accent",
      },
      {
        id: "confidence",
        kind: "chip",
        x: 548,
        y: 238,
        w: 260,
        h: 58,
        title: "Confidence & sample size",
        sub: "low-confidence flags",
        tone: "warn",
      },
    ],
    paths: [
      {
        id: "cl-api",
        d: "M 206 117 C 240 117, 240 123, 274 123",
        tone: "accent-3",
        dur: 2.3,
        delay: 0.2,
        arrow: true,
      },
      {
        id: "mcp-api",
        d: "M 206 236 C 248 236, 240 144, 274 144",
        tone: "accent-2",
        dur: 2.6,
        delay: 0.7,
        label: "JSON",
        lx: 238,
        ly: 184,
        arrow: true,
      },
      {
        id: "api-pg",
        d: "M 371 172 L 371 204",
        tone: "accent",
        dur: 1.9,
        delay: 0.4,
        label: "SQLc",
        lx: 400,
        ly: 190,
        arrow: true,
      },
      {
        id: "api-spark",
        d: "M 468 123 C 508 123, 508 134, 548 134",
        tone: "success",
        dur: 2.5,
        delay: 0.1,
        arrow: true,
      },
      {
        id: "pg-conf",
        d: "M 456 254 C 502 254, 502 267, 548 267",
        tone: "warn",
        dur: 2.8,
        delay: 0.9,
        arrow: true,
      },
    ],
  },

  ralvapass: {
    slug: "ralvapass",
    kicker: "Shared identity authority",
    title: "ralvapass · single port & JWKS loop",
    caption:
      "Illustrative architecture: one Go service owns user pools, sessions, passkeys, PATs, RBAC, and JWKS on a single port serving Connect, gRPC, and REST.",
    ariaLabel:
      "Architecture diagram showing downstream apps and credentials entering a single-port Go service for Connect, gRPC, and REST with user pools, RBAC, and JWKS, broadcasting JWKS public keys back to downstream apps while storing state in PostgreSQL and NATS.",
    zones: [
      {
        id: "pass-svc",
        x: 294,
        y: 74,
        w: 274,
        h: 252,
        label: "ONE PORT · GO",
        tone: "accent",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "apps",
        kind: "card",
        x: 34,
        y: 102,
        w: 176,
        h: 74,
        title: "Downstream apps",
        sub: "shared sign-in",
        tone: "accent-3",
      },
      {
        id: "creds",
        kind: "card",
        x: 34,
        y: 218,
        w: 176,
        h: 78,
        title: "Credentials",
        sub: "passkeys · PATs",
        tag: "sessions",
        tone: "accent-2",
      },
      {
        id: "port",
        kind: "hex",
        x: 326,
        y: 102,
        w: 210,
        h: 102,
        title: "Single Port",
        sub: "Connect · gRPC",
        tag: "REST",
        tone: "accent",
      },
      {
        id: "pools",
        kind: "bus",
        x: 318,
        y: 236,
        w: 226,
        h: 56,
        title: "User pools · RBAC",
        sub: "JWKS token authority",
        tone: "success",
      },
      {
        id: "pg",
        kind: "db",
        x: 654,
        y: 100,
        w: 172,
        h: 86,
        title: "PostgreSQL",
        sub: "pools & access",
        tone: "accent",
      },
      {
        id: "nats",
        kind: "bus",
        x: 654,
        y: 226,
        w: 172,
        h: 64,
        title: "NATS",
        sub: "event messaging",
        tone: "accent-2",
      },
    ],
    paths: [
      {
        id: "jwks-arc",
        d: "M 431 102 C 431 24, 122 24, 122 102",
        tone: "success",
        dur: 3.4,
        delay: 0.2,
        label: "JWKS public keys",
        lx: 276,
        ly: 34,
        dashed: true,
        arrow: true,
        packets: 2,
      },
      {
        id: "apps-port",
        d: "M 210 139 C 266 139, 270 153, 326 153",
        tone: "accent-3",
        dur: 2.3,
        delay: 0.3,
        label: "verify",
        lx: 264,
        ly: 134,
        arrow: true,
      },
      {
        id: "creds-port",
        d: "M 210 257 C 266 257, 270 172, 326 172",
        tone: "accent-2",
        dur: 2.6,
        delay: 0.8,
        label: "auth",
        lx: 262,
        ly: 228,
        arrow: true,
      },
      { id: "port-pools", d: "M 431 204 L 431 236", tone: "success", dur: 1.8, delay: 0.5, arrow: true },
      {
        id: "port-pg",
        d: "M 536 146 C 594 146, 596 143, 654 143",
        tone: "accent",
        dur: 2.4,
        delay: 0.1,
        arrow: true,
      },
      {
        id: "pools-nats",
        d: "M 544 264 C 598 264, 600 258, 654 258",
        tone: "accent-2",
        dur: 2.7,
        delay: 0.9,
        arrow: true,
      },
    ],
  },

  ralvasend: {
    slug: "ralvasend",
    kicker: "Delivery-only boundary",
    title: "ralvasend · transactional outbox & retries",
    caption:
      "Illustrative architecture: calling apps own notification policy while ralvasend isolates idempotent SMTP email and Web Push behind a PostgreSQL outbox.",
    ariaLabel:
      "Architecture diagram showing calling apps crossing into a delivery-only boundary containing Connect and gRPC intake, PostgreSQL transactional outbox, optional NATS bus, SMTP email with a retry loop, and Web Push.",
    zones: [
      {
        id: "send-bound",
        x: 244,
        y: 34,
        w: 586,
        h: 294,
        label: "DELIVERY-ONLY BOUNDARY",
        tone: "success",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "callers",
        kind: "card",
        x: 28,
        y: 140,
        w: 168,
        h: 86,
        title: "Calling apps",
        sub: "notification policy",
        tag: "when & what",
        tone: "accent-3",
      },
      {
        id: "rpc",
        kind: "chip",
        x: 272,
        y: 146,
        w: 148,
        h: 74,
        title: "Connect · gRPC",
        sub: "idempotent sends",
        tone: "accent",
      },
      {
        id: "outbox",
        kind: "db",
        x: 458,
        y: 80,
        w: 158,
        h: 88,
        title: "PostgreSQL",
        sub: "outbox & keys",
        tone: "success",
      },
      {
        id: "nats",
        kind: "bus",
        x: 458,
        y: 214,
        w: 158,
        h: 62,
        title: "NATS",
        sub: "optional bus",
        tone: "accent-2",
      },
      {
        id: "smtp",
        kind: "card",
        x: 656,
        y: 88,
        w: 152,
        h: 72,
        title: "SMTP email",
        sub: "email delivery",
        tone: "success",
      },
      {
        id: "push",
        kind: "card",
        x: 656,
        y: 210,
        w: 152,
        h: 72,
        title: "Web Push",
        sub: "browser delivery",
        tone: "accent-3",
      },
    ],
    paths: [
      {
        id: "call-rpc",
        d: "M 196 183 L 272 183",
        tone: "accent-3",
        dur: 2.0,
        delay: 0.2,
        label: "intent",
        lx: 234,
        ly: 171,
        arrow: true,
      },
      {
        id: "rpc-outbox",
        d: "M 420 172 C 438 172, 438 124, 458 124",
        tone: "success",
        dur: 2.3,
        delay: 0.4,
        arrow: true,
      },
      {
        id: "rpc-nats",
        d: "M 420 198 C 438 198, 438 245, 458 245",
        tone: "accent-2",
        dur: 2.8,
        delay: 0.9,
        dashed: true,
        arrow: true,
      },
      { id: "outbox-smtp", d: "M 616 124 L 656 124", tone: "success", dur: 1.9, delay: 0.1, arrow: true },
      {
        id: "outbox-push",
        d: "M 616 144 C 638 144, 634 246, 656 246",
        tone: "accent-3",
        dur: 2.6,
        delay: 0.7,
        arrow: true,
      },
      {
        id: "nats-push",
        d: "M 616 245 L 656 245",
        tone: "accent-2",
        dur: 2.2,
        delay: 0.5,
        dashed: true,
        arrow: true,
      },
      {
        id: "smtp-retry",
        d: "M 762 88 C 762 56, 702 56, 702 88",
        tone: "warn",
        dur: 2.4,
        delay: 0.3,
        label: "retry",
        lx: 732,
        ly: 48,
        dashed: true,
        arrow: true,
      },
    ],
  },

  ralvadocket: {
    slug: "ralvadocket",
    kicker: "Dual-schema persistence",
    title: "ralvadocket · mirror index & authoritative notes",
    caption:
      "Illustrative architecture: a disposable read-only backlog mirror schema and an authoritative daily notes schema sit behind one React portal and remote MCP.",
    ariaLabel:
      "Architecture diagram showing ralvabacklog snapshots writing into a mirror PostgreSQL schema and daily activity writing into an authoritative notes schema, both serving a React web portal and remote MCP behind one sign-in.",
    zones: [
      {
        id: "doc-pg",
        x: 294,
        y: 38,
        w: 264,
        h: 288,
        label: "DUAL-SCHEMA POSTGRESQL",
        tone: "accent-3",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "rbg",
        kind: "card",
        x: 34,
        y: 80,
        w: 180,
        h: 76,
        title: "ralvabacklog",
        sub: "pushes snapshots",
        tone: "warn",
      },
      {
        id: "activity",
        kind: "card",
        x: 34,
        y: 210,
        w: 180,
        h: 78,
        title: "Daily activity",
        sub: "notes · commits",
        tag: "reports",
        tone: "accent-2",
      },
      {
        id: "mirror",
        kind: "db",
        x: 334,
        y: 76,
        w: 184,
        h: 90,
        title: "Mirror schema",
        sub: "read-only · disposable",
        tone: "warn",
      },
      {
        id: "notes",
        kind: "db",
        x: 334,
        y: 204,
        w: 184,
        h: 90,
        title: "Notes schema",
        sub: "authoritative store",
        tone: "accent-2",
      },
      {
        id: "portal",
        kind: "card",
        x: 642,
        y: 80,
        w: 184,
        h: 76,
        title: "React web portal",
        sub: "one sign-in",
        tone: "accent-3",
      },
      {
        id: "mcp",
        kind: "card",
        x: 642,
        y: 210,
        w: 184,
        h: 76,
        title: "Remote MCP",
        sub: "one sign-in",
        tone: "accent",
      },
    ],
    paths: [
      {
        id: "rbg-mirror",
        d: "M 214 118 C 274 118, 274 121, 334 121",
        tone: "warn",
        dur: 2.3,
        delay: 0.2,
        label: "snapshot",
        lx: 266,
        ly: 108,
        arrow: true,
      },
      {
        id: "act-notes",
        d: "M 214 249 C 274 249, 274 249, 334 249",
        tone: "accent-2",
        dur: 2.5,
        delay: 0.6,
        label: "write",
        lx: 266,
        ly: 238,
        arrow: true,
      },
      {
        id: "mir-portal",
        d: "M 518 118 C 580 118, 580 118, 642 118",
        tone: "accent-3",
        dur: 2.4,
        delay: 0.1,
        arrow: true,
      },
      {
        id: "mir-mcp",
        d: "M 518 138 C 584 138, 578 238, 642 238",
        tone: "accent",
        dur: 3.1,
        delay: 0.9,
        dashed: true,
        arrow: true,
      },
      {
        id: "notes-portal",
        d: "M 518 238 C 584 238, 578 138, 642 138",
        tone: "accent-3",
        dur: 3.0,
        delay: 1.2,
        dashed: true,
        arrow: true,
      },
      {
        id: "notes-mcp",
        d: "M 518 254 C 580 254, 580 254, 642 254",
        tone: "accent",
        dur: 2.6,
        delay: 0.4,
        arrow: true,
      },
    ],
  },

  ralvabacklog: {
    slug: "ralvabacklog",
    kicker: "Git-native state folders",
    title: "ralvabacklog · single write path & state moves",
    caption:
      "Illustrative architecture: rbg CLI and local stdio MCP share one Go write path moving per-item Markdown files across pending, active, and done git directories.",
    ariaLabel:
      "Architecture diagram showing rbg CLI and local stdio MCP entering a single Go write path that updates pending, active, and done git state directories and feeds SQLite and ralvadocket snapshots.",
    zones: [
      {
        id: "rbg-git",
        x: 416,
        y: 34,
        w: 196,
        h: 294,
        label: "GIT STATE DIRECTORIES",
        tone: "warn",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "cli",
        kind: "card",
        x: 28,
        y: 74,
        w: 162,
        h: 70,
        title: "rbg CLI",
        sub: "Cobra · BubbleTea",
        tone: "accent",
      },
      {
        id: "mcp",
        kind: "card",
        x: 28,
        y: 214,
        w: 162,
        h: 70,
        title: "Local stdio MCP",
        sub: "agent edits",
        tone: "accent-2",
      },
      {
        id: "writer",
        kind: "hex",
        x: 230,
        y: 128,
        w: 146,
        h: 100,
        title: "Single Go",
        sub: "write path",
        tone: "accent",
      },
      {
        id: "pending",
        kind: "folder",
        x: 438,
        y: 66,
        w: 152,
        h: 64,
        title: "pending/",
        sub: "queued items",
        tone: "warn",
      },
      {
        id: "active",
        kind: "folder",
        x: 438,
        y: 156,
        w: 152,
        h: 64,
        title: "active/",
        sub: "in progress",
        tone: "accent-3",
      },
      {
        id: "done",
        kind: "folder",
        x: 438,
        y: 246,
        w: 152,
        h: 64,
        title: "done/",
        sub: "git log times",
        tone: "success",
      },
      {
        id: "sqlite",
        kind: "db",
        x: 664,
        y: 74,
        w: 162,
        h: 86,
        title: "SQLite",
        sub: "local index",
        tone: "accent",
      },
      {
        id: "docket",
        kind: "card",
        x: 664,
        y: 214,
        w: 162,
        h: 74,
        title: "ralvadocket",
        sub: "portal snapshots",
        tone: "accent-3",
      },
    ],
    paths: [
      {
        id: "cli-wr",
        d: "M 190 109 C 212 109, 208 164, 230 164",
        tone: "accent",
        dur: 2.0,
        delay: 0.2,
        arrow: true,
      },
      {
        id: "mcp-wr",
        d: "M 190 249 C 212 249, 208 194, 230 194",
        tone: "accent-2",
        dur: 2.3,
        delay: 0.6,
        arrow: true,
      },
      {
        id: "wr-pend",
        d: "M 376 160 C 406 160, 408 98, 438 98",
        tone: "warn",
        dur: 2.5,
        delay: 0.4,
        arrow: true,
      },
      {
        id: "wr-act",
        d: "M 376 178 C 406 178, 408 188, 438 188",
        tone: "accent-3",
        dur: 2.1,
        delay: 0.8,
        arrow: true,
      },
      {
        id: "wr-done",
        d: "M 376 196 C 406 196, 408 278, 438 278",
        tone: "success",
        dur: 2.7,
        delay: 0.1,
        arrow: true,
      },
      { id: "pend-act", d: "M 514 130 L 514 156", tone: "warn", dur: 1.7, delay: 0.3, arrow: true },
      { id: "act-done", d: "M 514 220 L 514 246", tone: "success", dur: 1.7, delay: 0.9, arrow: true },
      {
        id: "act-sql",
        d: "M 590 176 C 626 176, 628 117, 664 117",
        tone: "accent",
        dur: 2.4,
        delay: 0.5,
        arrow: true,
      },
      {
        id: "done-doc",
        d: "M 590 278 C 626 278, 628 251, 664 251",
        tone: "accent-3",
        dur: 2.6,
        delay: 0.7,
        arrow: true,
      },
    ],
  },

  "wro-fe-2027": {
    slug: "wro-fe-2027",
    kicker: "3D Smart Warehouse visualiser",
    title: "wro-fe-2027 · arena route & rulebook citations",
    caption:
      "Illustrative architecture: rulebook or random rounds drive a Three.js and Rapier3D Smart Warehouse grid with blocked aisles, clearance routes, scoring, and citations.",
    ariaLabel:
      "Architecture diagram showing round setup and Zustand store feeding a Smart Warehouse grid rendered with Three.js and Rapier3D where an animated rover navigates past blocked aisles A and B from start zone to target bay, outputting scoring view and rulebook citations.",
    zones: [
      {
        id: "wro-arena",
        x: 244,
        y: 34,
        w: 368,
        h: 294,
        label: "SMART WAREHOUSE · THREE.JS · RAPIER3D",
        tone: "accent-3",
        pattern: "warehouse",
      },
    ],
    nodes: [
      {
        id: "setup",
        kind: "card",
        x: 28,
        y: 82,
        w: 168,
        h: 72,
        title: "Round setup",
        sub: "rulebook / random",
        tone: "accent",
      },
      {
        id: "zustand",
        kind: "chip",
        x: 28,
        y: 216,
        w: 168,
        h: 66,
        title: "Zustand store",
        sub: "playback state",
        tone: "accent-2",
      },
      {
        id: "obs-a",
        kind: "obstacle",
        x: 306,
        y: 82,
        w: 94,
        h: 52,
        title: "blocked",
        sub: "aisle A",
        tone: "warn",
      },
      {
        id: "obs-b",
        kind: "obstacle",
        x: 454,
        y: 178,
        w: 98,
        h: 52,
        title: "blocked",
        sub: "aisle B",
        tone: "warn",
      },
      {
        id: "start",
        kind: "chip",
        x: 266,
        y: 262,
        w: 102,
        h: 46,
        title: "Start zone",
        sub: "run origin",
        tone: "success",
      },
      {
        id: "target",
        kind: "chip",
        x: 490,
        y: 66,
        w: 102,
        h: 46,
        title: "Target bay",
        sub: "clearance goal",
        tone: "accent-3",
      },
      {
        id: "score",
        kind: "card",
        x: 660,
        y: 82,
        w: 170,
        h: 72,
        title: "Scoring view",
        sub: "run score sum",
        tone: "success",
      },
      {
        id: "cite",
        kind: "card",
        x: 660,
        y: 214,
        w: 170,
        h: 72,
        title: "Rulebook cite",
        sub: "click 3D object",
        tone: "accent-3",
      },
    ],
    paths: [
      { id: "set-zu", d: "M 112 154 L 112 216", tone: "accent-2", dur: 2.0, delay: 0.2, arrow: true },
      { id: "set-ar", d: "M 196 118 L 244 118", tone: "accent", dur: 2.1, delay: 0.5, arrow: true },
      { id: "zu-ar", d: "M 196 249 L 244 249", tone: "accent-2", dur: 2.3, delay: 0.8, arrow: true },
      {
        id: "rover-route",
        d: "M 317 262 C 317 206, 424 236, 424 176 C 424 128, 434 108, 490 90",
        tone: "accent-3",
        dur: 4.0,
        delay: 0.4,
        arrow: true,
        packets: 1,
        packetKind: "rover",
      },
      { id: "ar-score", d: "M 612 118 L 660 118", tone: "success", dur: 2.2, delay: 0.3, arrow: true },
      { id: "ar-cite", d: "M 612 250 L 660 250", tone: "accent-3", dur: 2.4, delay: 0.7, arrow: true },
    ],
  },

  vtitan: {
    slug: "vtitan",
    kicker: "Layered robot autonomy",
    title: "vtitan · perception, testable code & ROS2",
    caption:
      "Illustrative architecture: YOLO perception on a Raspberry Pi feeds off-robot testable Python and Go autonomy layers under ROS2 and system documentation.",
    ariaLabel:
      "Architecture diagram showing YOLO perception on a Raspberry Pi feeding testable off-robot Python and Go autonomy modules, connected to ROS2 middleware and engineering documentation.",
    zones: [
      {
        id: "vt-test",
        x: 294,
        y: 40,
        w: 260,
        h: 282,
        label: "TESTABLE OFF-ROBOT",
        tone: "accent",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "yolo",
        kind: "card",
        x: 34,
        y: 132,
        w: 184,
        h: 92,
        title: "YOLO perception",
        sub: "Raspberry Pi",
        tag: "object detection",
        tone: "accent-3",
      },
      {
        id: "py",
        kind: "card",
        x: 326,
        y: 86,
        w: 196,
        h: 74,
        title: "Python autonomy",
        sub: "off-robot testable",
        tone: "accent-2",
      },
      {
        id: "go",
        kind: "card",
        x: 326,
        y: 198,
        w: 196,
        h: 74,
        title: "Go autonomy",
        sub: "compiled · faster",
        tone: "success",
      },
      {
        id: "ros2",
        kind: "bus",
        x: 632,
        y: 102,
        w: 194,
        h: 60,
        title: "ROS2",
        sub: "robot middleware",
        tone: "accent",
      },
      {
        id: "docs",
        kind: "card",
        x: 632,
        y: 204,
        w: 194,
        h: 74,
        title: "Engineering docs",
        sub: "system, not a script",
        tone: "warn",
      },
    ],
    paths: [
      {
        id: "yo-py",
        d: "M 218 164 C 270 164, 274 123, 326 123",
        tone: "accent-3",
        dur: 2.3,
        delay: 0.2,
        label: "frames",
        lx: 268,
        ly: 132,
        arrow: true,
      },
      {
        id: "yo-go",
        d: "M 218 192 C 270 192, 274 235, 326 235",
        tone: "success",
        dur: 2.5,
        delay: 0.6,
        arrow: true,
      },
      {
        id: "py-ros",
        d: "M 522 123 C 576 123, 578 132, 632 132",
        tone: "accent-2",
        dur: 2.4,
        delay: 0.1,
        arrow: true,
      },
      {
        id: "go-ros",
        d: "M 522 224 C 580 224, 576 144, 632 144",
        tone: "success",
        dur: 2.6,
        delay: 0.8,
        arrow: true,
      },
      {
        id: "go-doc",
        d: "M 522 246 C 576 246, 578 241, 632 241",
        tone: "warn",
        dur: 3.0,
        delay: 0.4,
        dashed: true,
        arrow: true,
      },
      {
        id: "py-doc",
        d: "M 522 142 C 580 142, 576 226, 632 226",
        tone: "warn",
        dur: 3.2,
        delay: 1.0,
        dashed: true,
        arrow: true,
      },
    ],
  },

  identity: {
    slug: "identity",
    kicker: "Hexagonal auth library",
    title: "identity · vertical slice, archtest & FORCE RLS",
    caption:
      "Illustrative architecture: HTTP, WebAuthn/TOTP, and OAuth 2.1/MCP enter one hexagonal Go module (go.ralva.dev/identity/v3) with archtest-enforced crypto isolation and swappable PostgreSQL FORCE RLS, Valkey, and OpenTelemetry adapters.",
    ariaLabel:
      "Architecture diagram showing HTTP gin split-cookie ML-DSA-65, WebAuthn passkeys and TOTP, and OAuth 2.1 for MCP entering the go.ralva.dev/identity/v3 module with internal/archtest, vertical-slice domain ports, and keyring-rotated crypto adapters, backed by PostgreSQL FORCE RLS, Valkey, and OpenTelemetry.",
    zones: [
      {
        id: "id-mod",
        x: 242,
        y: 34,
        w: 356,
        h: 294,
        label: "GO.RALVA.DEV/IDENTITY/V3 · ARCHTEST",
        tone: "accent",
        dashed: true,
      },
    ],
    nodes: [
      {
        id: "http",
        kind: "card",
        x: 28,
        y: 58,
        w: 170,
        h: 70,
        title: "HTTP · gin",
        sub: "split-cookie ML-DSA-65",
        tone: "accent-3",
      },
      {
        id: "webauthn",
        kind: "card",
        x: 28,
        y: 146,
        w: 170,
        h: 70,
        title: "Passkeys · 2FA",
        sub: "WebAuthn · TOTP",
        tone: "accent-2",
      },
      {
        id: "oauth",
        kind: "card",
        x: 28,
        y: 234,
        w: 170,
        h: 70,
        title: "OAuth 2.1 · MCP",
        sub: "PATs · service accts",
        tone: "warn",
      },
      {
        id: "arch",
        kind: "chip",
        x: 280,
        y: 66,
        w: 280,
        h: 48,
        title: "internal/archtest",
        sub: "imports & crypto isolation",
        tone: "warn",
      },
      {
        id: "core",
        kind: "hex",
        x: 274,
        y: 132,
        w: 292,
        h: 104,
        title: "Domain Ports",
        sub: "accounts · sessions · RBAC",
        tag: "vertical slice",
        tone: "accent",
      },
      {
        id: "crypto",
        kind: "bus",
        x: 280,
        y: 256,
        w: 280,
        h: 52,
        title: "jwt · argon2id · totp · hibp",
        sub: "keyring secret rotation",
        tone: "accent-2",
      },
      {
        id: "pg",
        kind: "db",
        x: 646,
        y: 58,
        w: 184,
        h: 88,
        title: "PostgreSQL",
        sub: "FORCE RLS · tx-local",
        tone: "accent",
      },
      {
        id: "valkey",
        kind: "db",
        x: 646,
        y: 162,
        w: 184,
        h: 78,
        title: "Valkey",
        sub: "session adapter",
        tone: "success",
      },
      {
        id: "otel",
        kind: "card",
        x: 646,
        y: 254,
        w: 184,
        h: 62,
        title: "OpenTelemetry",
        sub: "otel adapter",
        tone: "accent-3",
      },
    ],
    paths: [
      {
        id: "http-core",
        d: "M 198 93 C 240 93, 240 166, 281 166",
        tone: "accent-3",
        dur: 2.3,
        delay: 0.2,
        label: "HTTP",
        lx: 222,
        ly: 80,
        arrow: true,
      },
      {
        id: "wa-core",
        d: "M 198 181 C 236 181, 236 184, 274 184",
        tone: "accent-2",
        dur: 2.5,
        delay: 0.5,
        arrow: true,
      },
      {
        id: "oa-core",
        d: "M 198 269 C 240 269, 240 202, 281 202",
        tone: "warn",
        dur: 2.7,
        delay: 0.8,
        label: "OAuth",
        lx: 222,
        ly: 282,
        arrow: true,
      },
      {
        id: "arch-core",
        d: "M 420 114 L 420 132",
        tone: "warn",
        dur: 1.7,
        delay: 0.3,
        dashed: true,
        arrow: true,
      },
      {
        id: "crypto-core",
        d: "M 420 256 L 420 236",
        tone: "accent-2",
        dur: 1.7,
        delay: 0.8,
        arrow: true,
      },
      {
        id: "core-pg",
        d: "M 559 166 C 602 166, 602 102, 646 102",
        tone: "accent",
        dur: 2.3,
        delay: 0.1,
        label: "RLS",
        lx: 622,
        ly: 88,
        arrow: true,
      },
      {
        id: "core-valkey",
        d: "M 566 184 C 606 184, 606 201, 646 201",
        tone: "success",
        dur: 2.4,
        delay: 0.6,
        arrow: true,
      },
      {
        id: "core-otel",
        d: "M 559 202 C 602 202, 602 285, 646 285",
        tone: "accent-3",
        dur: 2.8,
        delay: 0.9,
        dashed: true,
        arrow: true,
      },
    ],
  },
};
