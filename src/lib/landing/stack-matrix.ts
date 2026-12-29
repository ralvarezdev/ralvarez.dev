/**
 * Pure data helpers for the landing page's filterable builds showcase and
 * bidirectional Tech-to-Work provenance matrix. No DOM access.
 */

import type { SceneProject } from "../scenes/types";

export const FLAGSHIP_SLUGS = ["ralvaskills", "klevor", "vtitan", "identity"] as const;

export const CATEGORY_ORDER = ["app", "platform", "tooling", "robotics"] as const;

export const CATEGORY_LABELS = {
  app: "Apps",
  platform: "Platform",
  tooling: "Tooling",
  robotics: "Robotics",
} satisfies Record<(typeof CATEGORY_ORDER)[number], string>;

export interface SkillGroupInput {
  readonly id: string;
  readonly label: string;
  readonly items: readonly string[];
}

export interface StackMatrixSkill {
  skill: string;
  slugs: string[];
  count: number;
}

export interface StackMatrixGroup {
  id: string;
  label: string;
  items: StackMatrixSkill[];
}

export interface StackMatrix {
  groups: StackMatrixGroup[];
  projectSkills: Record<string, string[]>;
}

const KEYWORD_ALIASES: Record<string, readonly string[]> = {
  "Three.js": ["threejs", "three.js"],
  "React Three Fiber": ["react three fiber", "threejs"],
  "Tailwind CSS": ["tailwind", "tailwind css"],
  "TanStack Query": ["tanstack query", "tanstack"],
  "Radix UI": ["radix", "radix ui"],
  "Android (Kotlin)": ["android", "kotlin"],
  "MCP SDKs": ["mcp"],
  "AI agents": ["ai agent", "ai agents", "mcp"],
  "AI skills": ["skills", "ai skills", "ai-tooling"],
  YOLO: ["yolo", "yolov11"],
  "Passkeys / WebAuthn": ["passkeys", "passkey", "webauthn"],
  "Web Push": ["web-push", "web push"],
  "REST APIs": ["rest"],
  "Hailo NPU (26 TOPS)": ["hailo-8", "hailo"],
  "Raspberry Pi 5": ["raspberry pi 5", "raspberry-pi", "raspberry pi"],
  PostgreSQL: ["postgresql", "postgres"],
  ConnectRPC: ["connectrpc", "connect"],
  "GitHub CI/CD": ["ci/cd", "github ci/cd"],
  "Docker Compose": ["docker compose"],
  "Google ADK": ["google adk"],
  "DeepSeek model integrations": ["deepseek"],
  "Pi Zero 2 W": ["pi zero 2 w"],
  "Pi Pico 2 W": ["pi pico 2 w"],
  "Cloudflare Tunnels": ["cloudflare tunnels"],
  "Cloudflare R2": ["cloudflare r2"],
  "Cloudflare Workers": ["cloudflare workers"],
};

const FLAGSHIP_SET = new Set<string>([...FLAGSHIP_SLUGS, "uns-platform"]);

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function matchesToken(haystack: string, tags: Set<string>, token: string): boolean {
  const needle = token.toLowerCase();
  if (tags.has(needle)) return true;
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(needle)}(?:$|[^a-z0-9])`);
  return pattern.test(haystack);
}

/** Projects outside the three flagship canvas showcases and the thesis centerpiece. */
export function secondaryBuilds(projects: readonly SceneProject[]): SceneProject[] {
  return projects.filter((p) => (p.slug ? !FLAGSHIP_SET.has(p.slug) : true));
}

/** Category filter definitions derived strictly from the supplied projects. */
export function categoriesOf(projects: readonly SceneProject[]): { id: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of projects) {
    const cat = p.category ?? "app";
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  const ordered = [
    ...CATEGORY_ORDER.filter((cat) => counts.has(cat)),
    ...[...counts.keys()].filter((cat) => !(CATEGORY_ORDER as readonly string[]).includes(cat)).sort(),
  ];
  return [
    { id: "all", label: "All", count: projects.length },
    ...ordered.map((id) => ({
      id,
      label: (CATEGORY_LABELS as Readonly<Record<string, string>>)[id] ?? id,
      count: counts.get(id) ?? 0,
    })),
  ];
}

/** Returns slugs of projects whose tags, language, summary, or focus match `skill`. */
export function matchSkillProjects(skill: string, projects: readonly SceneProject[]): string[] {
  const tokens = KEYWORD_ALIASES[skill] ?? [skill.toLowerCase()];
  const slugs: string[] = [];
  for (const p of projects) {
    if (!p.slug) continue;
    const tags = new Set(p.stack.map((t) => t.toLowerCase()));
    const haystack = [p.lang ?? "", p.summary, p.focus ?? "", ...p.stack].join(" ").toLowerCase();
    if (tokens.some((tok) => matchesToken(haystack, tags, tok))) {
      slugs.push(p.slug);
    }
  }
  return slugs;
}

/** Builds forward (skill -> slugs) and inverse (slug -> skills) provenance maps. */
export function buildStackMatrix(groups: readonly SkillGroupInput[], projects: readonly SceneProject[]): StackMatrix {
  const projectSkills: Record<string, string[]> = {};
  for (const p of projects) {
    if (p.slug) projectSkills[p.slug] = [];
  }

  const matrixGroups: StackMatrixGroup[] = groups.map((g) => ({
    id: g.id,
    label: g.label,
    items: g.items.map((skill) => {
      const slugs = matchSkillProjects(skill, projects);
      for (const slug of slugs) {
        projectSkills[slug]?.push(skill);
      }
      return { skill, slugs, count: slugs.length };
    }),
  }));

  return { groups: matrixGroups, projectSkills };
}
