---
status: draft
project: ralvarez.dev
date: 2026-10-06
related: []
---

# Workspace scope

Status: **implemented on `feat/workspace`** (not merged). Deviations from this draft are listed under "As built" at the end. This file scopes
one change: the four content views (`/projects`, `/now`, `/about`, `/writing`)
and the home become files in one workspace. It does not override
`profile.md` (content) or `concept.md` (visual direction); where it extends
`site-architecture.md`, approval of this file updates that one.

## Problem

- The same three projects are stated on four surfaces: `/projects` (full
  record), `/now` (the same record plus a focus line, then again in the
  activity panel), `/about` (`ls -la ~/projects/`) and the home.
- The role, city and education are stated twice on `/about` and again on the
  home and in the footer. Contact appears on `/about` and in every footer.
- Counts repeat ("3 projects · 3 active" up to three times on `/now`).
- Four metaphors (terminal, TUI dashboard, IDE explorer, plain page) with no
  shared frame, so the pages feel unrelated.
- `/writing` is empty and its body only links to the other pages.

## Concept

One workspace. The frame is identical on every page; the content inside each
file keeps its own identity.

Frame, shared and not overridable per page:

- Masthead (two rows on phones).
- Explorer: the site tree (`about.md`, `now.md`, `projects/`, `writing/`) as
  plain links. Works with scripts off. Collapses to the masthead nav on phones.
- Breadcrumb or tab for the open file.
- One status bar with per-file readout (D-8).
- Footer.
- Theme and type picker in the status bar or explorer, not the masthead (D-7).

Identity, per file (variation allowed inside the frame):

| File | Identity | May bring back |
|---|---|---|
| `about.md` | terminal session | typed/boot effects, the Signal, the diagram |
| `now.md` | dashboard | live-feel readouts, activity animation |
| `projects/` | editor with explorer and tabs | file-open transitions, per-project scenes |
| `writing/` | reading view | none until a post exists |
| home | workspace root, welcome view | boot, featured three |

Rules for variation: new motion honours `prefers-reduced-motion`, ships no
framework runtime (see `astro-architect` cost ladder), and every page works
without JS.

## Page roles

Each page owns one question. Every other page links to it instead of restating.

| Page | Owns | Does not contain |
|---|---|---|
| `/projects` | The full record per project: description, tags, language, status, dates, case study | The focus line's "what now" narrative |
| `/now` | The `focus` line per project, with name, `updated`, link to the project | Description, tags, category, activity panel |
| `/about` | Bio, robotics, facts, thesis, contact | Project list, a second copy of the role |
| `/writing` | Posts | Anything else. Hidden from the nav and explorer while empty |
| home | Featured three, one line of identity | Full project records |

## Decisions recorded

| # | Decision |
|---|---|
| D-6 | Prose in sans, labels and keys in mono (already applied) |
| D-7 | Picker moves out of the masthead into the status bar or explorer |
| D-8 | One status bar on every page, content per file; delete unused `tone="accent"` |
| D-9 | Keep `lab` as a hidden dev page and move it to tokens (T-4) |
| D-10 | Canonical role: the `whoami` header on `/about`, plus one line on the home. Remove other copies |
| D-11 | Fixed language colours everywhere, from palette tokens, AA on all 10 themes |
| D-12 | Home is the workspace root |

## Dedupe plan

- `/now`: replace the per-project panels with one row per project (name, focus,
  updated, link). Delete the activity panel. One count only.
- `/about`: delete the `ls ~/projects` block; merge `whoami` and the opening
  paragraph so the role is said once; keep contact here and decide whether the
  footer keeps its copy.
- Counts: one source (`summarizeProjects`), shown once per page, in the status
  bar.
- Add the visually hidden `h1` on `/now` and `/projects/[slug]`.

## In scope

- Shared workspace frame and the explorer component.
- Status bar and picker relocation (D-7, D-8).
- Content dedupe above.
- Home and nav: masthead links, explorer links, `/writing` visibility.
- `lab` to tokens (T-4), language colours (D-11).

## Out of scope

- New copy. Any change to personal text goes through `docs/designs/2026-09-30-profile.md` first
  (`site-profile-edit`, `site-authoring`).
- Spanish version (item 16), analytics, deployment.
- Showing anything on the confidential list in `docs/designs/2026-09-30-profile.md`.

## Open questions

Answered:

- **`/writing` while empty:** hidden from the nav and the explorer until a post
  exists. "Beyond code" on `/about` is still open (item 12).
- **Footer:** contact leaves the footer; `/about` and the explorer carry it.
  (Recorded from "ok"; say so if the footer should keep it.)
- **Explorer on phones:** B, the slide-in panel. It carries the picker, and the
  tree is plain links with a no-JS fallback.
- **Project pages:** `/projects/[slug]` is a file under `projects/` in the
  explorer, with its own tab.

Still open:

1. **Which round 2 ideas come back, and where.** The round 2 prototypes are in
   `prototypes/round2/`. See the table below; the owner picks per file.

### Round 2 ideas to reconsider

| Idea | Prototype | Today | Natural home in the workspace |
|---|---|---|---|
| Signal (the name as a particle field) | `name.html` | shipped on `/about` | home welcome view, or `about.md` |
| The bus (3D hexagonal message bus) | `bus.html` | shipped as a scene on `/play` | `about.md` thesis section, or the home |
| Perception (lidar point cloud) | `lidar.html` | shipped as a scene on `/play` | `projects/klevor` |
| tmux session (three panes, `:` commands) | `tmux.html` | built, unreferenced, kept on purpose | home, as the workspace root |
| One skin (shared grammar for all routes) | `skin.html` | partly absorbed by the shared shell | the frame itself (phase 1) |
| Motion (page transitions, scroll reveal) | `motion/` | shipped (`wipe`, `tear`, `fade`, `circle`) | file-open transitions |

## Phases

1. Frame: explorer, status bar, picker move, nav. All pages adopt it with their
   current content. Gate: `task verify`, 320 px sweep, 10 palettes.
2. Dedupe: `/now`, `/about`, counts, hidden `h1`s.
3. Identity: per-file variation and returned animations, one page at a time.
4. Cleanup: `lab` tokens, language colours, remove dead options, update
   `site-architecture.md`, `ROADMAP.md`.

Phases 1 and 2 are independent of each other; 3 needs 1.

## As built

- Frame, explorer (slide-in below 760px), picker in the status bar and one
  status bar everywhere: done on the home, `/now`, `/about`, `/thesis`,
  `/projects`, `/projects/[slug]`, `/writing` and the 404.
- `/now` is one row per project; `/about` lost the project list and the
  activity log; the thesis and the diagram moved to `/thesis`.
- The home is the tmux session filling the page, with project rows that link to
  their own pages. The session's page list, contact links and palette are not
  repeated inside it.
- `/writing` is out of the nav, the explorer, the status bar, the sitemap and the
  console until a post exists. The footer is gone; contact is in the explorer
  and on `/about`.
- Not done: the Signal stays on `/about` (the home already has its own boot);
  the lidar scene is not on `projects/klevor` (it needs a variant without the
  name); `lab` is still off the tokens (T-4).
