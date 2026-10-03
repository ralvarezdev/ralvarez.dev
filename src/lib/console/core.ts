/**
 * What the site console and the tmux scene's `:` line have in common: the
 * shape of terminal output and the small helpers every command uses.
 *
 * No DOM, no globals, no runtime imports, so it runs under
 * `node --experimental-strip-types`.
 */

/** A line of terminal output, described rather than rendered. */
export type OutputLine =
  | { kind: 'echo'; text: string }
  | { kind: 'row'; key: string; value: string }
  | { kind: 'text'; text: string; tone?: 'ok' | 'err' | 'muted' }
  | { kind: 'para'; text: string }
  | { kind: 'links'; items: readonly LinkItem[] };

export interface LinkItem {
  href: string;
  text: string;
  /** Opens in a new tab. */
  external?: boolean;
}

export const row = (key: string, value: string): OutputLine => ({ kind: 'row', key, value });

/** Resolves a palette by exact id, by label, or by a unique id prefix. */
export function findTheme(query: string, themes: readonly { id: string; label: string }[]): string | null {
  const q = query.toLowerCase();
  const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const exact = themes.find((t) => t.id === q || slug(t.label) === q);
  if (exact) return exact.id;
  const hits = themes.filter((t) => t.id.startsWith(q));
  return hits.length === 1 ? hits[0]!.id : null;
}

/** `:theme nord` and `theme nord` are the same; a blank line has no name. */
export function splitLine(raw: string): { line: string; name: string; args: string[] } {
  const line = raw.trim().replace(/^:\s*/, '');
  const [name = '', ...args] = line.split(/\s+/);
  return { line, name: name.toLowerCase(), args: line ? args : [] };
}
