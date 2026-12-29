---
status: active
project: ralvarez.dev
date: 2026-09-30
related: []
---

# ralvarez.dev — docs

Design and content specification for the site. **No application code lives in
this folder** — the Astro site is at the repo root.

## Source-of-truth rules

These four files disagree with each other in places, because they were written
at different times. When they conflict, the leftmost file below wins.

| Precedence | File | Owns |
|-----------|------|------|
| 1 | `docs/designs/2026-09-30-profile.md` | All personal content. Name, location, role, bio, projects, links. Never hardcode content from any other doc. |
| 2 | `docs/designs/2026-09-30-concept.md` | Which visual direction was chosen and why. |
| 3 | `docs/designs/2026-05-24-site-architecture.md` | Routes, layouts, data model, theme system. |
| 4 | `docs/designs/2026-05-24-design-brief.md` | Design rationale: tone, palette, typography, discipline. Historical in places. |
| — | `../mockups/archive/2026-05-24/` | Superseded. Reference only. Never build from it. |

Mockups live in `../mockups/`, not in this folder. They are **illustrations of
intent, not content**: their copy is invented (26 fake projects, wrong city,
"open to work" badge). Copy comes from `docs/designs/2026-09-30-profile.md`; the layout comes from the
mockup.

## Files

### `docs/designs/2026-09-30-profile.md`
Canonical personal content: identity, links, EN/ES bio, education, experience,
achievements, skills, the 3 public projects, hobbies, setup. Filled in by
interview. Contains confidentiality rules — Automation Labs work stays off the
site, the thesis idea can be explained but its source code is not public, some socials are not linked.

### `concept.md`
Records the choice of the **x-series** (five per-route archetypes) over the
earlier α/β/γ concepts, lists the three posture corrections made during
reconciliation, and is honest about what the choice costs.

### `site-architecture.md`
Astro stack, route → layout → mockup map, per-page section breakdowns, theme
and font switching, content collection schema, nav placement per layout.

### `brief.md`
Locked rationale from the design walkthrough: purpose, audience (superseded),
content inventory, tone, palette tokens, typography, layout limits. Sections 2
and 3 carry inline notes about what changed.

### `ROADMAP.md`
Pending work with priorities, owners and dependencies. A tracker, not a source
of truth: it does not override anything above.

### `claude-design.md`
The Claude Design canvas as a dossier: the frame, tokens, components, features
and page directions it specifies, each marked against the build, plus the
verification commands. A reference and status report, not a source of truth.

### Mockups (in `../mockups/`)
All mockups sit outside this folder, under `../mockups/`. See
`../mockups/README.md`. The Claude Design canvas is documented in
`claude-design.md` above. In short:

- `../mockups/ui-proposals/` — the five chosen mockups plus the token and
  switcher references. Open `../mockups/ui-proposals/2026-05-24/index.html` in a
  browser; `../mockups/ui-proposals/README.md` says what each file is.
- `../mockups/archive/2026-05-24/` — the superseded α/β/γ exploration.
  `../mockups/archive/README.md` maps each file to what replaced it.
- `../mockups/claude-design/2026-10-07/` — the Design canvas for the workspace redesign; see `claude-design.md`.

## Status

**Decided:** visual direction, stack, routes, data model, palette, typography,
audience posture, project inventory, the shared component kit (see the direction
update below), deployment target (Cloudflare Workers static assets).

**Not decided:**
- `/uses` route, currently dropped
- The open design questions in `ROADMAP.md` (D-6 to D-12)

**Done:** CI is written (`.github/workflows/ci.yml`, `task verify`) and deployment
runs on Cloudflare Workers (`task deploy`). Pending work, in order of priority,
is in `docs/backlog/pending/`.

## Direction update (2026-10)

The visual direction moved from editorial/Swiss to a **cyberpunk HUD** language,
and the "no shared component library" call above no longer holds. What changed:

- **One kit, six routes.** `src/lib/fx/` (motion, palette, loop, reveal, decode,
  boot) and `src/components/hud/` (Frame, SectionLabel, Chip, Readout, Button)
  are shared. Each route keeps its metaphor (terminal, TUI, IDE, sidebar) but
  wears the same labels, corner-bracket frames and chips.
- **Scenes.** The lidar scene opens the home; the bus diagram (3D or ASCII,
  switchable) and the name (the Signal particle field, compact) are on `/about`.
  Scenes are presentational and take plain props. The tmux session, the block-ASCII
  name (`NameAscii`) and the other scene code stay in the repo and in `/play` even
  where no page shows them.
- **Typography.** `src/styles/type.css` holds every size, weight, tracking and
  line-height as a token (`--fs-micro`, `--fw-semibold`, `--track-label`, ...), plus
  the one pattern repeated verbatim, `.t-label`. Families are only `--font-sans` /
  `--font-mono`. New styles use the tokens; a literal `11px` or `600` in a
  component is a bug. The fonts ship from the site (@fontsource, latin subset,
  woff2), one stylesheet per pairing in `src/styles/fonts/`, generated by
  `task fonts:build`. The default pairing comes with every page; the picker
  imports the others on demand. No request leaves for a third-party host. The
  favicon, `apple-touch-icon.png` and the social card `og.png` in `public/` are
  rendered by `task assets:build` from `public/favicon.svg` and
  `scripts/assets/og.html`.
- **Shared UI shapes.** One way to draw each thing that repeats:
  a section heading is `hud/SectionLabel` (`| 01 NAME` plus a hairline; markdown
  headings in case studies copy it in CSS); a project status is `hud/StatusChip`;
  a tag is `Chip`; a link in prose is `.fx-prose a`, a contact or identifier link
  `.fx-link`, an action link `.fx-action`, a primary action `hud/Button`. Projects
  are listed with `sortProjects()` everywhere. Also shared: a numbered page
  section is `hud/Section`; a TUI panel is `hud/Panel` (padding via `--panel-pad`);
  a dated list is `hud/ActivityLog` (`note`, `status`, `kind`; rows from
  `activityRows()`); a shell line is `hud/Prompt` and a command with its output
  `hud/TerminalBlock`; the window dots are `hud/TrafficLights`; the project cards
  are `ProjectGrid`; a key cap is `.fx-key`, a block cursor `.fx-cursor`, a live
  dot `.fx-dot`. The "3 projects · 2 active" line is `summarizeProjects()`.
- **No literals for what a token names.** Colours, type, motion, layers
  (`--z-*`), depth (`--shadow-*`) and spacing come from `global.css`/`type.css`.
  Spacing is the 4px scale plus half steps (`--s-half`, `--s-1h`, `--s-2h`,
  `--s-3h`) and `--term-gap` for a terminal session. A `px` literal in a
  padding, margin or gap, a number in `z-index`, or a duration in `ms` is a bug
  unless it is a one-off tuned to a single canvas (the scenes).
- **Drafts.** `draft: true` in a project's or post's frontmatter keeps it out of
  every page, the sitemap, `console.json` and the scenes. All reads go through
  `src/lib/content.ts` (`getPublicProjects`, `getPublishedPosts`), never
  `getCollection` directly.
- **Content lint.** `task content:lint` (part of `task verify`) checks every file
  in `src/content`. For all files, drafts included: the employer is never
  mentioned, no "open to work" wording, every link is listed in `profile.md`, and
  a project is on `data/repos.json` at its own repository. For published files:
  the three sections (The problem, Approach, What I wanted to learn) in order and
  not empty, no placeholder, a real post body, no date in the future.
- **Confidentiality gate.** `task confidential:check` (part of `task verify`)
  reads the built site and fails on: an external URL that `profile.md` does not
  list; a mention of the employer that is not one of the phrases in
  `data/confidentiality.json`; wording that says the owner is looking for work;
  and any private term in `CONFIDENTIAL_TERMS` or the gitignored
  `.confidential-terms`. To link somewhere new, add it to `profile.md` first.
- **Writing the site's text.** Four skills in `.claude/skills/` guide a coding
  agent through it, on one method (`site-authoring`: evidence, interview, a draft
  where every sentence has a source the owner confirmed, approval, the profile
  first): `site-add-project`, `site-update-now`, `site-write-post` and
  `site-profile-edit`. The gates above enforce the limits whatever the agent does;
  a `PostToolUse` hook (`.claude/settings.json`) runs the content lint and the
  parity test after each edit. `task projects:sync` is the only thing that reads
  GitHub, and only for the repositories on `data/repos.json`; `sync-projects.yml`
  opens the pull request but is `workflow_dispatch` only — the daily schedule is
  gone, so start it by hand from the Actions tab (or `task ci:local`).
- **Status bar.** Every route ends with the shared `hud/StatusBar`: where you are,
  the palette, whether motion is on, and how to open the console.
- **Console.** Any page opens a command line with `` ` `` or Ctrl/Cmd+K. It
  changes palette, route effect, speed and reduced motion, jumps to pages, and
  `play`s the animations (also served at `/play/<scene>`). Its code and data
  load on first use.
- **Motion.** Route changes wipe forward and glitch back (by pages already
  opened in the tab); the first visit of a session boots and decodes the name.
- **Idle motion.** Nothing loops at idle except the status dot, the caret, and the
  scenes themselves (the lidar sweep, the bus packets, the 3D orbit), each of which
  stops under reduced motion or when off screen.
- **Shared shell.** Every route starts with `Masthead` (wordmark, the four pages,
  the palette picker), always on `--shell`, so those three never move between
  pages. Below it each route keeps its metaphor (hero, terminal window, TUI,
  editor, sidebar). Widths are two rungs in `global.css`: `--shell-narrow`
  820 (`/about`) and `--shell` 1100 (every other route, `/now` included, so the
  left edge matches the masthead); `SiteFooter` takes one of them. Chrome breakpoints are 640
  (phone) and 900 (tablet) only; scene-internal queries are not on that ladder.
  `ProjectGrid` is the one list of project cards (home and `/projects`), and
  `/projects` opens on it instead of on a case study. The status bar is the same
  on every route (`tone="accent"` stays as an unused option for D-8), and it
  drops its console hint wherever the floating console button is shown.
- **Single sources.** `src/lib/site.ts` is the profile data; `src/lib/fx/constants.ts`
  holds storage keys, attributes and bounds shared with the inline guards.

The earlier sections of this file describe the editorial build and are kept as
history. Where they disagree with the above, the above wins.

## Built so far

Routes live in `src/pages/`, components in `src/components/` (the shared kit in
`hud/` and `fx/`), the scenes in `src/components/scenes/` with their logic in
`src/lib/scenes/`, the projects collection in `src/content/projects/`.
`task verify` is the gate: type-check, unit tests, build, link check, the palette
contrast audit and the console checks.

| Route | What it is |
|-------|------------|
| `/` | Home: the lidar scene, the `site.status` readout, work, now, activity |
| `/projects`, `/projects/[slug]` | VS Code explorer and case study |
| `/now` | TUI dashboard |
| `/about` | Terminal session: bio, the Signal name, the bus diagram |
| `/writing`, `/writing/[slug]` | Sticky sidebar, index and article. The index renders an empty state: the mockup's four articles were invented and were not reproduced. Add a file to `src/content/writing/` to publish |
| `/play/<scene>` | The scenes full screen, one page each (`bus`, `lidar`, `name`, `tmux`); noindex, opened by the console's `play` |
| `/404` | Terminal-style not-found page |
| `/console.json`, `/sitemap.xml`, `/robots.txt` | Data for the console; the sitemap and robots for search engines |

There is also a development-only `/lab` (`src/lab/lab.astro`, registered by
`astro.config.mjs` for `astro dev`); `astro build` never sees it.

**One kit, not six layouts.** The routes keep their own metaphor, but a section
heading, a status, a tag, a link and a button are each one component or class
(see "Shared UI shapes" above), the site navigation is the status bar on every
route, and the home adds a masthead. The earlier worry that a shared `Nav` would
need six optional props did not hold once the status bar took over that job.

**On mobile.** `/projects` drops its activity bar below 900px and shows its
explorer as one row of project pills, `/now` collapses its index into a
horizontal scroller, `/writing` turns its sidebar into a header, and the bus
scene stacks its controls and nodes. All of this was checked in 390px captures,
and the console button clears the status bar down to 320px; none of it has been
tried on a device.
