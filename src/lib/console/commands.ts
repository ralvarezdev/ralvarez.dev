/**
 * The site console's commands: a pure parser and executor.
 *
 * Like the tmux scene's `:` line, a command never touches the page. It returns
 * what to print and what the host should do, and console.ts applies it. That
 * split is what lets every command run from a plain script (see
 * scripts/verify-console.mjs).
 *
 * Everything a command says about the world arrives through the context, which
 * the host builds from /console.json. Nothing about the person is written here.
 */

import { PLAYABLE_NAMES, PLAYABLES } from "./catalog.ts";
import { findTheme, type OutputLine, row, splitLine } from "./core.ts";

/** Route transition styles; mirrors ROUTE_EFFECTS in lib/fx/constants.ts. */
export const ROUTE_EFFECT_NAMES = ["auto", "wipe", "tear", "fade", "none"] as const;

const SPEED_MIN = 0.25;
const SPEED_MAX = 3;

export type Effect =
  | { type: "clear" }
  | { type: "close" }
  | { type: "theme"; id: string }
  | { type: "route"; effect: string }
  | { type: "speed"; value: number }
  | { type: "reduce"; on: boolean }
  | { type: "goto"; href: string }
  | { type: "play"; name: string };

export interface CommandResult {
  lines: OutputLine[];
  effects: Effect[];
}

export interface ConsoleContext {
  themes: readonly { id: string; label: string }[];
  currentTheme: string | null;
  routeEffect: string;
  speed: number;
  reduced: boolean;
  /** Site pages: `home`, `projects`, `now`, `about`, `writing`. */
  routes: readonly { href: string; label: string }[];
  projects: readonly { id: string; name: string; tag: string }[];
  contact: readonly { label: string; href: string; text: string }[];
  about: readonly string[];
  facts: readonly { key: string; value: string }[];
  /** `whoami`: the one-screen identity. */
  whoami: { name: string; role: string; place: string; langs: string };
  /** `neofetch`: a system readout, one row per line. */
  neofetch: readonly { key: string; value: string }[];
  /** `cat`: file name -> the lines to print. */
  files: Readonly<Record<string, readonly OutputLine[]>>;
}

type Handler = (args: string[], ctx: ConsoleContext) => CommandResult;

const ok = (lines: OutputLine[] = [], effects: Effect[] = []): CommandResult => ({ lines, effects });
const text = (t: string, tone?: "ok" | "err" | "muted"): OutputLine => ({ kind: "text", text: t, tone });
const fail = (t: string): CommandResult => ok([text(t, "err")]);

/** Resolves a destination by page label, or by project id (to its case study). */
export function findDestination(query: string, ctx: Pick<ConsoleContext, "routes" | "projects">): string | null {
  const q = query.toLowerCase().replace(/^\/+|\/+$/g, "");
  const route = ctx.routes.find((r) => r.label === q || r.href.replace(/^\//, "") === q);
  if (route) return route.href;
  if (q === "") return "/";
  const project = ctx.projects.find((p) => p.id === q || p.name.toLowerCase() === q);
  return project ? `/projects/${project.id}` : null;
}

function parseBoolean(value: string | undefined): boolean | null {
  if (value === "on" || value === "true" || value === "1") return true;
  if (value === "off" || value === "false" || value === "0") return false;
  return null;
}

const BASE = {
  help: () =>
    ok([
      row("help", "this list"),
      row("whoami", "who I am, in one screen"),
      row("neofetch", "the setup, as a system readout"),
      row("about", "short bio"),
      row("projects", "the public projects"),
      row("facts", "a few light-hearted facts"),
      row("cat <file>", "read a file; without a name, lists them"),
      row("contact", "public links"),
      row("goto <page>", "go to a page or a project (also: cd)"),
      row("ls", "the pages"),
      row("theme [name]", "switch palette; without a name, lists them"),
      row("route [effect]", "page transition: auto, wipe, tear, fade, none"),
      row("speed [n]", "motion speed, 0.25 to 3"),
      row("reduce [on|off]", "reduce motion"),
      row("play [name]", "run an animation; without a name, lists them"),
      row("clear", "clear this output"),
      row("exit", "close (also Esc)"),
    ]),

  about: (_a, ctx) => ok(ctx.about.map((t): OutputLine => ({ kind: "para", text: t }))),

  projects: (_a, ctx) =>
    ok([...ctx.projects.map((p) => row(p.name, p.tag)), text("goto <project> opens its case study", "muted")]),

  facts: (_a, ctx) => ok(ctx.facts.map((f) => row(f.key, f.value))),

  contact: (_a, ctx) =>
    ok(
      ctx.contact.map(
        (c): OutputLine => ({
          kind: "links",
          items: [{ href: c.href, text: c.text, external: /^https?:/.test(c.href) }],
        }),
      ),
    ),

  ls: (_a, ctx) => ok([{ kind: "links", items: ctx.routes.map((r) => ({ href: r.href, text: `${r.label}/` })) }]),

  goto: (args, ctx) => {
    if (!args[0]) return fail("goto what? try: goto about");
    const href = findDestination(args[0], ctx);
    if (!href) return fail(`no such page or project: ${args[0]}`);
    return ok([text(`→ ${href}`, "ok")], [{ type: "goto", href }]);
  },

  theme: (args, ctx) => {
    const query = args[0];
    if (!query) {
      return ok(ctx.themes.map((t) => row(t.id, t.id === ctx.currentTheme ? `${t.label}  (current)` : t.label)));
    }
    const id = findTheme(query, ctx.themes);
    if (!id) return fail(`unknown palette: ${query} (run "theme" to list)`);
    return ok([text(`palette: ${id}`, "ok")], [{ type: "theme", id }]);
  },

  route: (args, ctx) => {
    const query = args[0]?.toLowerCase();
    if (!query) {
      return ok([
        row("current", ctx.routeEffect),
        row("options", ROUTE_EFFECT_NAMES.join(" · ")),
        text("auto: wipe to new pages, glitch cut when going back", "muted"),
      ]);
    }
    if (!(ROUTE_EFFECT_NAMES as readonly string[]).includes(query)) {
      return fail(`unknown effect: ${query} (${ROUTE_EFFECT_NAMES.join(", ")})`);
    }
    return ok([text(`route effect: ${query}`, "ok")], [{ type: "route", effect: query }]);
  },

  speed: (args, ctx) => {
    if (!args[0])
      return ok([row("speed", `${ctx.speed.toFixed(2)}×`), text(`range ${SPEED_MIN} to ${SPEED_MAX}`, "muted")]);
    const n = Number(args[0]);
    if (!Number.isFinite(n) || n <= 0) return fail(`not a number: ${args[0]}`);
    const value = Math.min(SPEED_MAX, Math.max(SPEED_MIN, n));
    return ok([text(`speed: ${value.toFixed(2)}×`, "ok")], [{ type: "speed", value }]);
  },

  reduce: (args, ctx) => {
    if (!args[0]) return ok([row("reduce motion", ctx.reduced ? "on" : "off")]);
    const on = parseBoolean(args[0]);
    if (on === null) return fail("use: reduce on | reduce off");
    return ok([text(`reduce motion: ${on ? "on" : "off"}`, "ok")], [{ type: "reduce", on }]);
  },

  play: (args) => {
    const query = args[0]?.toLowerCase();
    if (!query) {
      return ok([
        ...PLAYABLES.map((p) => row(p.name, p.blurb)),
        text("play <name> closes the console and runs it", "muted"),
      ]);
    }
    if (!PLAYABLE_NAMES.includes(query)) return fail(`nothing called ${query} (run "play" to list)`);
    return ok([text(`playing ${query}`, "ok")], [{ type: "play", name: query }]);
  },

  whoami: (_a, ctx) =>
    ok([
      row("name", ctx.whoami.name),
      row("role", ctx.whoami.role),
      row("place", ctx.whoami.place),
      row("langs", ctx.whoami.langs),
    ]),

  neofetch: (_a, ctx) => ok(ctx.neofetch.map((n) => row(n.key, n.value))),

  cat: (args, ctx) => {
    const name = args[0]?.toLowerCase();
    if (!name) {
      return ok([...Object.keys(ctx.files).map((f): OutputLine => text(f)), text("cat <file> reads one", "muted")]);
    }
    const lines = ctx.files[name];
    if (!lines) return fail(`cat: ${args[0]}: No such file or directory`);
    return ok([...lines]);
  },

  clear: () => ok([], [{ type: "clear" }]),

  exit: () => ok([], [{ type: "close" }]),
} satisfies Record<string, Handler>;

/** Aliases share the handler of the command they stand for. */
const HANDLERS: Readonly<Record<string, Handler>> = { ...BASE, cd: BASE.goto, quit: BASE.exit };

/** The names a visitor can type, in help order, for completion. */
export const COMMAND_NAMES: readonly string[] = Object.keys(HANDLERS).filter((n) => n !== "cd" && n !== "quit");

/** Completes the word being typed: a command name, or the argument of a command that has a closed set. */
export function complete(partial: string, ctx: ConsoleContext): string[] {
  const m = /^(\S*)(\s+)?(\S*)$/.exec(partial.trimStart());
  if (!m) return [];
  const [, name = "", gap, arg = ""] = m;
  if (!gap) return COMMAND_NAMES.filter((c) => c.startsWith(name.toLowerCase()));
  const pool: Record<string, readonly string[]> = {
    goto: [...ctx.routes.map((r) => r.label), ...ctx.projects.map((p) => p.id)],
    cd: [...ctx.routes.map((r) => r.label), ...ctx.projects.map((p) => p.id)],
    theme: ctx.themes.map((t) => t.id),
    route: ROUTE_EFFECT_NAMES,
    reduce: ["on", "off"],
    play: PLAYABLE_NAMES,
    cat: Object.keys(ctx.files),
  };
  return (pool[name.toLowerCase()] ?? []).filter((v) => v.startsWith(arg.toLowerCase()));
}

/** Starter commands for someone who does not type. Rendered as chips by the host. */
export function suggestions(ctx: Pick<ConsoleContext, "projects">): string[] {
  const project = ctx.projects[0]?.id;
  return ["help", "whoami", "neofetch", project ? `goto ${project}` : "goto about", "cat luna", "theme dracula"];
}

/** Runs one command line. The echo of the line is the first output line, except for `clear`. */
export function runCommand(raw: string, ctx: ConsoleContext): CommandResult {
  const { line, name, args } = splitLine(raw);
  if (!line) return ok();
  const handler = Object.hasOwn(HANDLERS, name) ? HANDLERS[name] : undefined;
  const result = handler ? handler(args, ctx) : fail(`unknown command: ${name} (try help)`);
  const cleared = result.effects.some((e) => e.type === "clear");
  return { ...result, lines: cleared ? result.lines : [{ kind: "echo", text: line }, ...result.lines] };
}
