/**
 * Shared helpers for the /projects IDE layout (x5).
 *
 * Grouping is `status → category`, matching the /now TUI so both routes read
 * the same collection with the same shape. See docs/site-architecture.md.
 */

import { featuredProjects } from './site';
import type { SceneProject } from './scenes/types';

export const STATUS_ORDER = ['active', 'wip', 'archived'] as const;
export type Status = (typeof STATUS_ORDER)[number];

const STATUS_GLYPH: Record<string, string> = { active: '●', wip: '◐', archived: '○' };
const STATUS_TONE: Record<string, 'ok' | 'warn' | 'dim'> = { active: 'ok', wip: 'warn', archived: 'dim' };

/** The mark and the colour of a status, defined once for every place that shows one. */
export const statusGlyph = (status: string): string => STATUS_GLYPH[status] ?? '○';
export const statusTone = (status: string): 'ok' | 'warn' | 'dim' => STATUS_TONE[status] ?? 'dim';

export const CATEGORY_LABEL: Record<string, string> = {
  tooling: 'tooling',
  robotics: 'robotics',
};

/**
 * Dot color per language, mirroring editor file-icon conventions. Used for the
 * tree entries and the tab strip. Unknown languages fall back to the muted
 * token rather than guessing.
 */
export const LANG_COLOR: Record<string, string> = {
  go: 'var(--accent-3)',
  python: 'var(--warn)',
  'c++': 'var(--danger)',
  rust: 'var(--accent-2)',
  typescript: 'var(--accent)',
  astro: 'var(--danger)',
};

export function langColor(lang: string): string {
  const key = lang.split(',')[0].trim().toLowerCase();
  return LANG_COLOR[key] ?? 'var(--fg-faint)';
}

export interface ProjectEntry {
  id: string;
  data: {
    name: string;
    cli?: string;
    lang: string;
    summary: string;
    status: string;
    category: string;
    tags: string[];
    updated: Date;
    github: string;
    demo?: string;
    focus?: string;
    pinned: boolean;
    public: boolean;
  };
}

export interface StatusGroup {
  status: Status;
  count: number;
  categories: { label: string; projects: ProjectEntry[] }[];
}

/**
 * Groups by status then category. Empty statuses are dropped entirely —
 * with three active projects there is no wip or archived bucket, and a
 * dangling ` wip ` header reads as a bug.
 */
export function groupProjects(projects: ProjectEntry[]): StatusGroup[] {
  const groups: StatusGroup[] = [];

  for (const status of STATUS_ORDER) {
    const inStatus = projects.filter((p) => p.data.status === status);
    if (inStatus.length === 0) continue;

    const byCategory = new Map<string, ProjectEntry[]>();
    for (const p of inStatus) {
      const key = p.data.category;
      if (!byCategory.has(key)) byCategory.set(key, []);
      byCategory.get(key)!.push(p);
    }

    groups.push({
      status,
      count: inStatus.length,
      categories: [...byCategory.entries()]
        .map(([label, items]) => ({ label: CATEGORY_LABEL[label] ?? label, projects: items }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    });
  }

  return groups;
}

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
  return [...entries].sort((a, b) => b.data.updated.getTime() - a.data.updated.getTime() || featuredRank(a.id) - featuredRank(b.id));
}

/** Default project shown when /projects is opened without a slug: most
 *  recently updated active project, falling back to newest of any status. */
export function defaultProject(projects: ProjectEntry[]): ProjectEntry | undefined {
  const active = projects.filter((p) => p.data.status === 'active');
  return sortProjects(active.length ? active : projects)[0];
}

/** Entries in the profile's featured order; the rest follow in their given order. */
export function sortFeatured<T extends { id: string }>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => featuredRank(a.id) - featuredRank(b.id));
}

/** The plain object a scene receives for one public project. */
export function toSceneProject(p: ProjectEntry): SceneProject {
  const { name, summary, tags, github, demo, cli } = p.data;
  return { name, summary, stack: tags, github, demo, cli };
}

export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

/** Redacts the origin — the tree and breadcrumb should read as a path, not a
 *  URL, which is how a file explorer presents it. */
export const repoPath = (github: string): string => github.replace(/^https:\/\/github\.com\//, '');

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
  return [`${projects.length} project${projects.length === 1 ? '' : 's'}`, ...counts].join(' · ');
}

/** The first sentence of a project's summary, for a one-line row. */
export const summaryLine = (summary: string): string => `${summary.replace(/\s+/g, ' ').trim().split('.')[0]}.`;

/** The project that ships a command-line tool of its own, if any: what "shipping" points at. */
export const shippingProject = <T extends { data: { cli?: string } }>(projects: readonly T[]): T | undefined =>
  projects.find((p) => p.data.cli);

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

/** Projects as rows of an activity list: newest as given, a line each, linked to the case study if asked. */
export function activityRows(projects: readonly ProjectEntry[], opts: { links?: boolean } = {}): LogRow[] {
  return projects.map((p) => ({
    date: isoDate(p.data.updated),
    datetime: isoDate(p.data.updated),
    name: p.id,
    note: summaryLine(p.data.summary),
    status: p.data.status,
    href: opts.links ? `/projects/${p.id}` : undefined,
  }));
}

/** The element id of a project's panel on /now, shared by the panel and the index that links to it. */
export const nowAnchor = (id: string): string => `now-${id}`;
