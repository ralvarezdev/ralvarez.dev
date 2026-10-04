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

/**
 * The one order every route uses: most recently updated first. Projects
 * updated on the same day (all three were) fall back to the profile's
 * featured order instead of the collection's alphabetical one, so the home,
 * /now, /about and /projects list the same project first.
 */
export function sortProjects<T extends { id: string; data: { updated: Date } }>(entries: readonly T[]): T[] {
  const rank = (id: string): number => {
    const i = (featuredProjects as readonly string[]).indexOf(id);
    return i === -1 ? featuredProjects.length : i;
  };
  return [...entries].sort((a, b) => b.data.updated.getTime() - a.data.updated.getTime() || rank(a.id) - rank(b.id));
}

/** Default project shown when /projects is opened without a slug: most
 *  recently updated active project, falling back to newest of any status. */
export function defaultProject(projects: ProjectEntry[]): ProjectEntry | undefined {
  const active = projects.filter((p) => p.data.status === 'active');
  return sortProjects(active.length ? active : projects)[0];
}

/** Entries in the profile's featured order; the rest follow in their given order. */
export function sortFeatured<T extends { id: string }>(entries: readonly T[]): T[] {
  const rank = (id: string): number => {
    const i = (featuredProjects as readonly string[]).indexOf(id);
    return i === -1 ? featuredProjects.length : i;
  };
  return [...entries].sort((a, b) => rank(a.id) - rank(b.id));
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