/**
 * The architecture the bus scene draws, as DATA.
 *
 * Nothing in this file knows about canvas, cameras or pixels. It says what the
 * nodes are, what role each plays and which way data flows between them; the
 * geometry (bus-geometry.ts) decides where things sit and the renderer
 * (bus-render.ts) decides how they look. Editing `ARCHITECTURE` is enough to
 * change the picture, the legend and the screen-reader table together.
 *
 * It is an ILLUSTRATION and is captioned as one. The nodes are the shape of a
 * hexagonal, message-bus design (protocols in, one port, a core of adapter ->
 * domain -> adapter that also sits on a bus, one port, interfaces out). It
 * carries no measurements, versions or throughput: the packets that travel it
 * are decoration.
 *
 * Safe to import from Astro frontmatter: no DOM access, and the one import
 * from the kit is type-only.
 */

import type { TokenName } from "../fx";

/** Where a node sits in the left-to-right flow. Decides placement and shape. */
export type ArchStage =
  | "source" //        protocol blocks the core consumes (left)
  | "inbound-port" //  the single entry point
  | "core" //          adapters and the domain, in flow order
  | "bus" //           the message bus running beneath the core
  | "outbound-port" // the single exit point
  | "sink"; //         interfaces the data is exposed through (right)

/** Hexagonal-architecture role, shown to the reader. */
export type ArchRole = "driven-adapter" | "driving-adapter" | "port" | "bus-adapter" | "domain" | "bus";

/** Colour family. Mapped to design tokens by TONE_TOKEN, never to a hex. */
export type ArchTone = "inbound" | "core" | "outbound" | "bus" | "port";

export interface ArchNode {
  id: string;
  /** Full name: legend, tooltip, table. */
  label: string;
  /** Short name painted on the canvas. */
  short: string;
  stage: ArchStage;
  role: ArchRole;
  tone: ArchTone;
  summary: string;
}

/** A directed hop. A link that touches the bus node travels along the bus. */
export interface ArchLink {
  from: string;
  to: string;
}

export interface Architecture {
  /** What the picture shows, for the heading screen readers get. */
  title: string;
  /** Order matters: sources and sinks stack in this order, core nodes run left to right. */
  nodes: readonly ArchNode[];
  links: readonly ArchLink[];
  /** The always-visible caption. Keep the word "illustrative". */
  caption: string;
  /** Plain-language reading of the diagram for screen readers. */
  narrative: readonly string[];
}

/** Colours are tokens. `floor` is geometry-only (the slab under the core). */
export const TONE_TOKEN: Record<ArchTone | "floor", TokenName> = {
  inbound: "accent-3",
  core: "accent",
  outbound: "accent-2",
  bus: "success",
  port: "fg",
  floor: "fg-muted",
};

export const ROLE_LABEL: Record<ArchRole, string> = {
  "driven-adapter": "driven adapter",
  "driving-adapter": "driving adapter",
  port: "port",
  "bus-adapter": "adapter on the bus",
  domain: "domain",
  bus: "bus",
};

const PROTOCOL = "Industrial protocol the core consumes.";
const INTERFACE = "One of three interfaces the data is exposed through.";

export const ARCHITECTURE: Architecture = {
  title: "Illustrative architecture: hexagonal core on a NATS message bus",
  caption: "illustrative architecture",
  narrative: [
    "Three inbound protocols (OPC UA, Modbus, MQTT) connect to one inbound port.",
    "The inbound port feeds the hexagonal core: an adapter, the domain, and a second adapter.",
    "Both adapters are also connected to the NATS bus that runs beneath the core.",
    "The core's second adapter leaves through one outbound port.",
    "The outbound port feeds three consumers: MCP, REST and gRPC.",
  ],
  nodes: [
    {
      id: "opcua",
      label: "OPC UA",
      short: "OPC UA",
      stage: "source",
      role: "driven-adapter",
      tone: "inbound",
      summary: PROTOCOL,
    },
    {
      id: "modbus",
      label: "Modbus",
      short: "Modbus",
      stage: "source",
      role: "driven-adapter",
      tone: "inbound",
      summary: PROTOCOL,
    },
    {
      id: "mqtt",
      label: "MQTT",
      short: "MQTT",
      stage: "source",
      role: "driven-adapter",
      tone: "inbound",
      summary: PROTOCOL,
    },
    {
      id: "inport",
      label: "Inbound port",
      short: "port",
      stage: "inbound-port",
      role: "port",
      tone: "port",
      summary: "One entry point. Every inbound protocol plugs in here.",
    },
    {
      id: "inad",
      label: "Inbound adapter",
      short: "adapter",
      stage: "core",
      role: "bus-adapter",
      tone: "inbound",
      summary: "Receives from the port; talks to the domain and to the NATS bus.",
    },
    {
      id: "domain",
      label: "Domain",
      short: "domain",
      stage: "core",
      role: "domain",
      tone: "core",
      summary: "The business logic. Knows nothing about protocols or transports.",
    },
    {
      id: "outad",
      label: "Outbound adapter",
      short: "adapter",
      stage: "core",
      role: "bus-adapter",
      tone: "outbound",
      summary: "Receives from the domain or the NATS bus; sends out through the port.",
    },
    {
      id: "bus",
      label: "NATS",
      short: "NATS",
      stage: "bus",
      role: "bus",
      tone: "bus",
      summary: "The messaging backbone running beneath the core. Both adapters are clients of it.",
    },
    {
      id: "outport",
      label: "Outbound port",
      short: "port",
      stage: "outbound-port",
      role: "port",
      tone: "port",
      summary: "One exit point. Every consumer is served from here.",
    },
    {
      id: "mcp",
      label: "MCP",
      short: "MCP",
      stage: "sink",
      role: "driving-adapter",
      tone: "outbound",
      summary: INTERFACE,
    },
    {
      id: "rest",
      label: "REST",
      short: "REST",
      stage: "sink",
      role: "driving-adapter",
      tone: "outbound",
      summary: INTERFACE,
    },
    {
      id: "grpc",
      label: "gRPC",
      short: "gRPC",
      stage: "sink",
      role: "driving-adapter",
      tone: "outbound",
      summary: INTERFACE,
    },
  ],
  links: [
    { from: "opcua", to: "inport" },
    { from: "modbus", to: "inport" },
    { from: "mqtt", to: "inport" },
    { from: "inport", to: "inad" },
    // Direct path through the domain first, bus path second: the packet
    // simulation picks among a pair's routes in this order.
    { from: "inad", to: "domain" },
    { from: "domain", to: "outad" },
    { from: "inad", to: "bus" },
    { from: "bus", to: "outad" },
    { from: "outad", to: "outport" },
    { from: "outport", to: "mcp" },
    { from: "outport", to: "rest" },
    { from: "outport", to: "grpc" },
  ],
};

/** Throws a readable error for data the geometry could not draw. */
export function validateArchitecture(arch: Architecture): void {
  const ids = new Set<string>();
  for (const n of arch.nodes) {
    if (ids.has(n.id)) throw new Error(`bus: duplicate node id "${n.id}"`);
    ids.add(n.id);
  }
  for (const l of arch.links) {
    if (!ids.has(l.from) || !ids.has(l.to)) throw new Error(`bus: link ${l.from} -> ${l.to} names an unknown node`);
  }
  if (arch.nodes.filter((n) => n.stage === "bus").length > 1) throw new Error("bus: at most one bus node is supported");
}

export interface NodeNeighbours {
  receivesFrom: ArchNode[];
  sendsTo: ArchNode[];
}

/** Who feeds a node and whom it feeds, derived from the links. */
export function neighboursOf(arch: Architecture, id: string): NodeNeighbours {
  const byId = new Map(arch.nodes.map((n) => [n.id, n] as const));
  const pick = (ids: string[]): ArchNode[] => ids.flatMap((i) => byId.get(i) ?? []);
  return {
    receivesFrom: pick(arch.links.filter((l) => l.to === id).map((l) => l.from)),
    sendsTo: pick(arch.links.filter((l) => l.from === id).map((l) => l.to)),
  };
}

/** The legend reads like the picture: sources, the core, sinks. */
export function legendGroups(arch: Architecture): ArchNode[][] {
  const group = (n: ArchNode): number => (n.stage === "source" ? 0 : n.stage === "sink" ? 2 : 1);
  const out: ArchNode[][] = [[], [], []];
  for (const n of arch.nodes) out[group(n)]!.push(n);
  return out.filter((g) => g.length > 0);
}
