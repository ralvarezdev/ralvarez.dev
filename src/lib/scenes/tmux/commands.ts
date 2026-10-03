/**
 * The `:` command line: a pure parser and executor.
 *
 * No DOM, no globals, no imports at runtime (types only), so it runs under
 * `node --experimental-strip-types`. A command never touches the page: it
 * returns what to print (`lines`) and what the host should do (`effects`), and
 * terminal.ts / index.ts apply them. That split is what makes every command
 * testable from a plain script.
 *
 * Everything the commands say about the world comes in through the context:
 * the projects, the palette list and the links are never written here.
 */

import type { SceneIdentity, SceneProject } from '../types';

export type PaneIndex = 0 | 1 | 2;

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

/** Something the host has to do after the command ran. */
export type Effect =
  | { type: 'focus-pane'; pane: PaneIndex }
  | { type: 'theme'; id: string }
  | { type: 'clear' };

export interface CommandResult {
  /** Empty for a blank command. */
  lines: OutputLine[];
  effects: Effect[];
  /** One-line message for the status area at the end of the command line. */
  status?: { text: string; error: boolean };
}

export interface CommandContext {
  identity: Pick<SceneIdentity, 'name' | 'title' | 'location' | 'role'>;
  projects: readonly Pick<SceneProject, 'name' | 'stack' | 'cli'>[];
  themes: readonly { id: string; label: string }[];
  /** Active palette id, for marking it in the `theme` listing. */
  currentTheme: string | null;
  /** The status-bar windows: real routes. */
  windows: readonly { href: string; label: string }[];
  /** Public contact links. */
  contact: readonly { label: string; href: string; text: string }[];
  /** Paragraphs for `about`, already composed from the profile. */
  about: readonly string[];
}

/** What a project's one-word tag is: its CLI if it has one, else its first stack label. */
export function projectTag(p: Pick<SceneProject, 'stack' | 'cli'>): string {
  return p.cli ? `cli · ${p.cli}` : (p.stack[0] ?? '');
}

type Handler = (args: string[], ctx: CommandContext) => CommandResult;

const ok = (lines: OutputLine[] = [], effects: Effect[] = [], status?: CommandResult['status']): CommandResult => ({
  lines,
  effects,
  status,
});

const fail = (text: string): CommandResult => ({
  lines: [{ kind: 'text', text, tone: 'err' }],
  effects: [],
  status: { text, error: true },
});

/** Resolves a palette by exact id, by label, or by a unique id prefix. */
export function findTheme(query: string, themes: CommandContext['themes']): string | null {
  const q = query.toLowerCase();
  const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const exact = themes.find((t) => t.id === q || slug(t.label) === q);
  if (exact) return exact.id;
  const hits = themes.filter((t) => t.id.startsWith(q));
  return hits.length === 1 ? hits[0]!.id : null;
}

const row = (key: string, value: string): OutputLine => ({ kind: 'row', key, value });

const HANDLERS: Readonly<Record<string, Handler>> = {
  help: () =>
    ok([
      row('help', 'this list'),
      row('projects', 'jump to the project list'),
      row('about', 'short bio'),
      row('contact', 'public links'),
      row('theme <name>', 'switch palette; "theme" lists them'),
      row('ls', 'the windows in this session'),
      row('clear', 'clear this output'),
      row('keys', 'Tab · Ctrl-b + arrow · j k Enter · ← → in pane 1 · Esc'),
    ]),

  keys: () =>
    ok([
      row('Tab', 'next pane, then the page (never trapped)'),
      row('Ctrl-b ←↑↓→', 'move between panes; Ctrl-b o cycles'),
      row('j k  ↑ ↓', 'move in the project list, scroll in pane 0'),
      row('Enter', 'open the selected project'),
      row('← →', 'spin the figure (pane 1)'),
      row(':', 'command line'),
      row('Esc', 'leave the command line'),
    ]),

  projects: (_a, ctx) =>
    ok(
      ctx.projects.map((p) => row(p.name, projectTag(p))),
      [{ type: 'focus-pane', pane: 2 }],
      { text: `${ctx.projects.length} public projects — pane 2`, error: false },
    ),

  about: (_a, ctx) => ok(ctx.about.map((text): OutputLine => ({ kind: 'para', text }))),

  contact: (_a, ctx) =>
    ok(
      ctx.contact.map((c): OutputLine => ({
        kind: 'links',
        items: [{ href: c.href, text: c.text, external: /^https?:/.test(c.href) }],
      })),
    ),

  theme: (args, ctx) => {
    const query = args[0];
    if (!query) {
      return ok(
        ctx.themes.map((t) => row(t.id, t.id === ctx.currentTheme ? `${t.label}  (current)` : t.label)),
      );
    }
    const id = findTheme(query, ctx.themes);
    if (!id) return fail(`unknown palette: ${query} (run "theme" to list)`);
    return ok([{ kind: 'text', text: `palette: ${id}`, tone: 'ok' }], [{ type: 'theme', id }], {
      text: `palette: ${id}`,
      error: false,
    });
  },

  clear: () => ok([], [{ type: 'clear' }], { text: 'cleared', error: false }),

  ls: (_a, ctx) =>
    ok([{ kind: 'links', items: ctx.windows.map((w) => ({ href: w.href, text: `${w.label}/` })) }]),
};

/** The names a visitor can type, in help order. */
export const COMMAND_NAMES: readonly string[] = Object.keys(HANDLERS);

/**
 * Runs one command line. A leading `:` is accepted (people type it twice) and
 * a blank line is a no-op. The echo of the line itself is the first output
 * line, except for `clear`, which wipes it along with everything else.
 */
export function runCommand(raw: string, ctx: CommandContext): CommandResult {
  const line = raw.trim().replace(/^:\s*/, '');
  if (!line) return ok();
  const [name = '', ...args] = line.split(/\s+/);
  const echo: OutputLine = { kind: 'echo', text: line };
  const handler = Object.hasOwn(HANDLERS, name.toLowerCase()) ? HANDLERS[name.toLowerCase()] : undefined;
  // tmux phrases this as "unknown command: foo"
  const result = handler ? handler(args, ctx) : fail(`unknown command: ${name}`);
  const cleared = result.effects.some((e) => e.type === 'clear');
  return { ...result, lines: cleared ? result.lines : [echo, ...result.lines] };
}
