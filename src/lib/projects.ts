/**
 * Shared helpers for the routes that list projects: one order, one summary line,
 * and the plain object a scene takes. See docs/designs/2026-05-24-site-architecture.md.
 */

import type { CollectionEntry } from "astro:content";
import type { SceneProject } from "./scenes/types";
import { featuredProjects } from "./site";

export const STATUS_ORDER = ["active", "wip", "archived"] as const;
export type Status = (typeof STATUS_ORDER)[number];

const STATUS_GLYPH: Record<string, string> = { active: "●", wip: "◐", archived: "○" };
const STATUS_TONE: Record<string, "ok" | "warn" | "dim"> = { active: "ok", wip: "warn", archived: "dim" };

/** The mark and the colour of a status, defined once for every place that shows one. */
export const statusGlyph = (status: string): string => STATUS_GLYPH[status] ?? "○";
export const statusTone = (status: string): "ok" | "warn" | "dim" => STATUS_TONE[status] ?? "dim";

/**
 * Dot color per language, mirroring editor file-icon conventions. Used for the
 * tree entries and the tab strip. Unknown languages fall back to the muted
 * token rather than guessing.
 */
export const LANG_COLOR: Record<string, string> = {
  go: "var(--accent-3)",
  python: "var(--warn)",
  "c++": "var(--danger)",
  rust: "var(--accent-2)",
  kotlin: "var(--accent-2)",
  typescript: "var(--accent)",
  astro: "var(--danger)",
};

export function langColor(lang: string): string {
  const key = (lang.split(",")[0] ?? "").trim().toLowerCase();
  return LANG_COLOR[key] ?? "var(--fg-faint)";
}

export type ProjectData = CollectionEntry<"projects">["data"];
export type ProjectEntry = Pick<CollectionEntry<"projects">, "id" | "data">;

/** Strips scheme, optional `www.`, and trailing slash for compact link labels. */
export const bareUrl = (url: string): string => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Position in the profile's featured list; projects outside it rank after it. */
const featuredRank = (id: string): number => {
  const i = (featuredProjects as readonly string[]).indexOf(id);
  return i === -1 ? featuredProjects.length : i;
};

/**
 * The one order every route uses: most recently updated first. Projects
 * updated on the same day (all three were) fall back to the profile's
 * featured order instead of the collection's alphabetical one, so the home,
 * /now, /about and /projects list the same project first.
 */
export function sortProjects<T extends { id: string; data: { updated: Date } }>(entries: readonly T[]): T[] {
  return [...entries].sort(
    (a, b) => b.data.updated.getTime() - a.data.updated.getTime() || featuredRank(a.id) - featuredRank(b.id),
  );
}

/** Entries in the profile's featured order; the rest follow in their given order. */
export function sortFeatured<T extends { id: string }>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => featuredRank(a.id) - featuredRank(b.id));
}

/** The plain object a scene receives for one public project. */
export function toSceneProject(p: ProjectEntry): SceneProject {
  const { name, summary, tags, github, demo, cli, lang, status, focus, category, source } = p.data;
  return {
    slug: p.id,
    name,
    summary,
    stack: tags,
    lang,
    status,
    category,
    source,
    ...(github !== undefined ? { github } : {}),
    ...(demo !== undefined ? { demo } : {}),
    ...(cli !== undefined ? { cli } : {}),
    ...(focus !== undefined ? { focus } : {}),
  };
}

export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

/** Redacts the origin — the tree and breadcrumb should read as a path, not a
 *  URL, which is how a file explorer presents it. */
export const repoPath = (github: string): string => github.replace(/^https:\/\/github\.com\//, "");

/** How many projects sit in each status, in the order the statuses first appear. */
export function countByStatus(projects: readonly { data: { status: string } }[]): Record<string, number> {
  return projects.reduce<Record<string, number>>((acc, p) => {
    acc[p.data.status] = (acc[p.data.status] ?? 0) + 1;
    return acc;
  }, {});
}

/** "3 projects · 2 active · 1 wip": the headline of a listing (the /now bar, the IDE status bar). */
export function summarizeProjects(projects: readonly { data: { status: string } }[]): string {
  const counts = Object.entries(countByStatus(projects)).map(([status, n]) => `${n} ${status}`);
  return [`${projects.length} project${projects.length === 1 ? "" : "s"}`, ...counts].join(" · ");
}

/** One row of a dated list (see hud/ActivityLog). */
export interface LogRow {
  date: string;
  /** Set when `date` is a real date, so it is marked up as one. */
  datetime?: string;
  name: string;
  note?: string;
  status?: string;
  kind?: string;
  href?: string;
}
