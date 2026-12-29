/**
 * The diagrams on the case studies. Every label comes from the project's own
 * case study (src/content/projects) or its summary; nothing here is new
 * information about the project. If a case study changes, change the diagram.
 */

export interface FlowNode {
  title: string;
  note?: string;
}

export interface FlowStage {
  label: string;
  nodes: FlowNode[];
}

export interface FlowDiagramData {
  /** What the picture shows, in a sentence, for the caption and for assistive technology. */
  caption: string;
  stages: FlowStage[];
}

export const diagrams: Record<string, FlowDiagramData> = {
  ralvaskills: {
    caption: "How a skill gets from the registry to a machine, and how the MCP finds it.",
    stages: [
      {
        label: "registry",
        nodes: [{ title: "skills", note: "declared and versioned" }],
      },
      {
        label: "rsk",
        nodes: [
          { title: "rsk CLI", note: "caches, versions and shares" },
          { title: "rsk MCP", note: "discovers, suggests for each project, installs" },
        ],
      },
      {
        label: "every machine",
        nodes: [
          { title: "~/.claude/skills", note: "Claude Code" },
          { title: "~/.config/opencode/skills", note: "OpenCode" },
        ],
      },
    ],
  },
  vtitan: {
    caption: "The layers of the robot, from what it sees to the code that acts on it.",
    stages: [
      {
        label: "perception",
        nodes: [{ title: "YOLO", note: "object detection on a Raspberry Pi" }],
      },
      {
        label: "autonomy",
        nodes: [
          { title: "Python", note: "testable off the robot" },
          { title: "Go", note: "testable off the robot; compiled, so faster" },
        ],
      },
      {
        label: "on top of it all",
        nodes: [{ title: "ROS2" }, { title: "documentation", note: "the robot treated as a system, not a script" }],
      },
    ],
  },
  ralvafi: {
    caption: "Illustrative flow: one hexagonal Go core serving web, Android, CLI, and MCP over PostgreSQL and NATS.",
    stages: [
      {
        label: "clients",
        nodes: [
          { title: "Web UI", note: "React/TypeScript SPA embedded in binary" },
          { title: "Android", note: "Kotlin client" },
          { title: "CLI & MCP", note: "AI agent access" },
        ],
      },
      {
        label: "go core",
        nodes: [
          { title: "Hexagonal / DDD", note: "bounded contexts" },
          { title: "REST · gRPC · MCP", note: "single-process server" },
        ],
      },
      {
        label: "state & bus",
        nodes: [
          { title: "PostgreSQL", note: "multi-currency tracking" },
          { title: "NATS", note: "event messaging" },
        ],
      },
    ],
  },
  ralvagym: {
    caption: "Illustrative flow: structured workout input from clients and MCP through Go and SQLc into analytics.",
    stages: [
      {
        label: "input",
        nodes: [
          { title: "Web & Android", note: "React and Kotlin clients" },
          { title: "MCP tools", note: "validated structured JSON" },
        ],
      },
      {
        label: "go api",
        nodes: [
          { title: "REST · gRPC", note: "hexagonal Go API" },
          { title: "SQLc", note: "PostgreSQL queries" },
        ],
      },
      {
        label: "analytics",
        nodes: [
          { title: "Trend layer", note: "volume, plateaus, overload" },
          { title: "Confidence", note: "sample size and low-confidence flags" },
        ],
      },
    ],
  },
  ralvapass: {
    caption: "Illustrative flow: one Go identity authority serving Connect, gRPC, and REST on a single port.",
    stages: [
      {
        label: "callers",
        nodes: [
          { title: "Apps", note: "shared login flows" },
          { title: "Users", note: "sessions, passkeys, PATs" },
        ],
      },
      {
        label: "identity port",
        nodes: [
          { title: "Connect · gRPC · REST", note: "one Go service, one port" },
          { title: "RBAC & JWKS", note: "keys published for downstream apps" },
        ],
      },
      {
        label: "backing",
        nodes: [
          { title: "PostgreSQL", note: "user pools and access state" },
          { title: "NATS", note: "event messaging" },
        ],
      },
    ],
  },
  ralvasend: {
    caption: "Illustrative flow: delivery-only notifications decoupled from caller policy via a transactional outbox.",
    stages: [
      {
        label: "callers",
        nodes: [
          { title: "Calling apps", note: "decide when and what to notify" },
          { title: "Connect · gRPC", note: "idempotent send requests" },
        ],
      },
      {
        label: "outbox",
        nodes: [
          { title: "PostgreSQL", note: "transactional outbox" },
          { title: "NATS", note: "optional event dispatch" },
        ],
      },
      {
        label: "delivery",
        nodes: [
          { title: "SMTP email", note: "retries and idempotency" },
          { title: "Web Push", note: "browser delivery" },
        ],
      },
    ],
  },
  ralvadocket: {
    caption: "Illustrative flow: a disposable backlog mirror and authoritative notes store behind one portal.",
    stages: [
      {
        label: "sources",
        nodes: [
          { title: "ralvabacklog", note: "pushes backlog snapshots" },
          { title: "Daily notes", note: "synced commits and reports" },
        ],
      },
      {
        label: "postgresql",
        nodes: [
          { title: "Mirror schema", note: "read-only backlog index" },
          { title: "Notes schema", note: "authoritative store" },
        ],
      },
      {
        label: "access",
        nodes: [
          { title: "Web portal", note: "React and TypeScript UI" },
          { title: "Remote MCP", note: "behind one sign-in" },
        ],
      },
    ],
  },
  ralvabacklog: {
    caption: "Illustrative flow: one write path manages per-item Markdown state in git and feeds portal snapshots.",
    stages: [
      {
        label: "interfaces",
        nodes: [
          { title: "rbg CLI", note: "Cobra and BubbleTea" },
          { title: "Local stdio MCP", note: "shared write path" },
        ],
      },
      {
        label: "git store",
        nodes: [
          { title: "pending / active / done", note: "directory encodes state" },
          { title: "Git history", note: "derives timestamps" },
        ],
      },
      {
        label: "downstream",
        nodes: [
          { title: "SQLite", note: "local index" },
          { title: "Portal snapshots", note: "pushed to ralvadocket" },
        ],
      },
    ],
  },
  "wro-fe-2027": {
    caption: "Illustrative flow: Smart Warehouse rounds, 3D playback, and cited rulebook inspection in the browser.",
    stages: [
      {
        label: "setup",
        nodes: [
          { title: "Rulebook rounds", note: "or random scenarios" },
          { title: "Zustand", note: "round and run state" },
        ],
      },
      {
        label: "3d scene",
        nodes: [
          { title: "Three.js · R3F", note: "browser 3D visualiser" },
          { title: "Rapier3D", note: "robot routes and clearances" },
        ],
      },
      {
        label: "study output",
        nodes: [
          { title: "Scoring view", note: "run score breakdown" },
          { title: "Citations", note: "click objects for rulebook page" },
        ],
      },
    ],
  },
  identity: {
    caption:
      "Illustrative flow: inbound HTTP, passkeys, and OAuth 2.1/MCP enter one hexagonal Go library with swappable adapters and PostgreSQL FORCE RLS.",
    stages: [
      {
        label: "flows",
        nodes: [
          { title: "HTTP · gin", note: "split-cookie ML-DSA-65" },
          { title: "WebAuthn · TOTP", note: "passkeys and 2FA" },
          { title: "OAuth 2.1 · MCP", note: "PATs and service accounts" },
        ],
      },
      {
        label: "identity/v3",
        nodes: [
          { title: "Domain ports", note: "accounts, sessions, RBAC" },
          { title: "internal/archtest", note: "imports and crypto isolation" },
        ],
      },
      {
        label: "adapters",
        nodes: [
          { title: "PostgreSQL", note: "transaction-local FORCE RLS" },
          { title: "Valkey · otel", note: "swappable infra adapters" },
        ],
      },
    ],
  },
};
