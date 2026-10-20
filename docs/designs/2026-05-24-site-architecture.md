---
status: active
project: ralvarez.dev
date: 2026-05-24
related: []
---

# ralvarez.dev — Site Architecture

> **Scope.** Source of truth for routes, layouts, the data model, and the
> theme/font system. Visual direction is in `concept.md`; personal content is
> in `profile.md`; design rationale is in `brief.md`.
>
> **Reconciled against `profile.md`.** Earlier drafts described 26 projects, a
> Madrid-based freelance persona, and a GitHub-API content feed. All three were
> wrong. Real state: 3 public projects, a Maracaibo-based backend engineer at
> Automation Labs, hand-written content collections. Specifics are noted inline
> wherever a mockup still disagrees.

## Stack

- **Framework**: Astro
- **Fonts**: Inter + JetBrains Mono (default) — user-switchable
- **Palette**: Tokyo Night (default) — user-switchable
- **Theme persistence**: `localStorage` + `data-theme` / `data-font` on `<html>`

---

## Route map

| Route | Layout | Source mockup | Status |
|-------|--------|---------------|--------|
| `/` | Startup landing | x7 | built |
| `/projects` | VS Code — file explorer + case study | x5 | built |
| `/projects/[slug]` | VS Code — case study (same layout) | x5 | built |
| `/now` | TUI dashboard — status, focus, activity | x9 | built |
| `/about` | Full terminal session — bio | x1 | built |
| `/writing` | Sticky sidebar — index | x3 | built, empty state |
| `/writing/[slug]` | Sticky sidebar — article | x3 | built, no posts yet |

`/uses` is not routed. It was deferred in `brief.md`'s content inventory;
`profile.md` already holds the content, but a uses page is nice-to-have and not
worth a route before the five above ship. Reinstating it is a one-entry
addition.

---

## Pages

### `/` — Home (x7)

First impression. One job: communicate who you are and direct visitors to the right place.

**Sections (top to bottom):**
1. **Nav** — logo, links (`projects · now · about · writing`), theme picker, font picker
2. **Hero** — name, role, "currently shipping rsk". Two CTAs: `View projects` → `/projects`, plus a secondary link into the strongest case study.
   - **No "open to work" badge.** `x7.html` carries an `open to work · backend / infra` pill; `profile.md` says the opposite. Remove it.
   - The role line should read computer engineer / backend engineer, not the generic "backend developer building CLI tools".
3. **Featured projects** — the 3 public projects. The `pinned` filter is not needed at this count, and the "see all N" link is **dropped**: sending someone to `/projects` to find 3 of 3 projects is worse than showing all 3 here.
4. **Activity** — release/commit log built from the collection's `updated` dates
5. **Now** — 1-paragraph blurb with a link to `/now`
6. **Footer** — email · github · linkedin · rss

---

### `/projects` and `/projects/[slug]` — VS Code (x5)

Both routes share the same layout. The file explorer tree on the left acts as the project browser — clicking a file navigates between projects without leaving the VS Code aesthetic.

On `/projects` (no slug), the grid of all projects is shown.
On `/projects/[slug]`, that project's case study is the open file.

**Layout:**
```
masthead   (shared; it is the window's title bar)
tab bar    [main.go ×]  [README.md ×]  [docs ×]
────────────────────────────────────────────────────────────────────────────
file tree (3 projects)        editor pane
──────────────────────────  ──────────────────────────────────────────────
▾ active                       // ralvaskills — case study
  → main.go        ← active
    skills/                      The problem I was solving,
▾ robotics                      the architecture, caching
  → vtitan/                      layer design, benchmarks,
  → klevor/                      and lessons learned.
────────────────────────────────────────────────────────────────────────────
statusbar   ⎇ main  ● Go  ·  active  ·  Ln 1  UTF-8  ·  3 projects
```

**Grouping:** `status → category` (same as TUI, consistent data source)

> `x5.html` shows 26 invented repos (`devkit`, `llm-bench`, `agent-runner`, …)
> and lists `rsk` as separate from `ralvaskills` — it is the CLI *for* that
> project, not a fourth entry. The real tree is `ralvaskills`, `vtitan`,
> `klevor`.

**Interactions:**
- Clicking a file in the tree opens that project's case study in the editor
- Tabs persist open projects during the session
- Filter input at top of file explorer (`Ctrl+P` feel)

---

**Content per project (editor pane):**
- Metadata header (language, version, stars, status, tags, links)
- Problem statement
- Architecture / technical decisions
- Code snippets where relevant
- Benchmarks or results
- Lessons learned
- Links (GitHub, live demo if applicable)

---

### `/now` — TUI dashboard (x9)

A live-feeling status dashboard. Answers the question "what is Ramon working on right now?" in three panels.

**Layout:**
```
titlebar   3 projects · 3 active · shipping rsk
────────────────────────────────────────────────────────────────────────────
left panel (index)             right column (one focus panel per project)
──────────────────────────    ──────────────────────────────────────────────
  ralvaskills  Go  active      # ralvaskills
  vtitan       Python, Go      name     ralvaskills
  klevor       Python          lang     Go
                               status   ● active
                               focus    Registry caching and version
                                        pinning across machines.
                               ── next project ──
────────────────────────────────────────────────────────────────────────────
activity strip   latest work, from the collection's updated dates
────────────────────────────────────────────────────────────────────────────
3 in flight                     home · projects · about
```

Each focus panel shows narrative text rather than a full case study — that lives on `/projects/[slug]`, linked from the panel's action row.

**Built differently from this sketch.** The left list is an anchor nav and all three focus panels are shown stacked, rather than one panel swapping in and out. A single-swap panel means `display: none` on the others, which hides the focus narrative from keyboard and screen-reader users — the one thing the page exists to convey. With three projects, showing all three also beats making a visitor click to see two thirds of the page. `:target` marks the panel a row jumped to.

The status bar advertises no keybindings. `[j] [k] [/] [?] [q]` are keys for a process that is not running behind a URL, and a hint bar that lies about its own behaviour is worse than no bar.

> `x9.html` invents 26 projects across four statuses. The real count is 3, all
> `active`. Keep `wip` and `archived` in the schema so the first archived
> project needs no migration — but render the `── wip ──` separator only when
> that bucket has entries, or the panel shows a dangling header.
>
> **Resolved:** the focus narrative is a `focus:` frontmatter field, one line per
> project. It falls back to `summary:` when absent, so the panel is never empty.

---

### `/about` — Terminal session (x1)

Personal / bio page. The terminal IS the page — no nav chrome. Static, updated when things change. Copy is generated from `profile.md`; the block structure below is the layout, not the final wording.

**Terminal session:**
```
$ whoami
Ramón Álvarez — computer engineer · Maracaibo, Venezuela
Backend Engineer at Automation Labs (remote)
Go · Python · TypeScript · C++

$ cat about.md
I build backend systems and developer tooling for the AI-native era.
Interested in distributed systems, clean architecture, and
zero-to-useful time. Have led teams to national robotics
competitions: architecture, robot code, model training.

$ cat thesis.md
Distributed architecture with NATS for industrial telemetry.
OPC UA · Modbus · MQTT in; MCP · REST · gRPC out.
Universidad Rafael Urdaneta — graduating Cum Laude.

$ cat now.md
Building this site in Astro.
Shipping rsk — the CLI for ralvaskills.
Next: public registry.

$ tail -n 5 ~/activity.log
▌
```

The activity log renders from the collection's `updated` dates. It must not
describe Automation Labs work beyond the role title — that work is confidential
(`profile.md`). Rust is listed as limited in the profile and should not appear
in the `whoami` language line.

---

### `/writing` — Article index (x3)

Sidebar fixed, content scrolls. Sidebar shows identity + nav + article list.

**The collection is empty.** `x3.html` ships four articles with titles,
excerpts, dates and reading times; all of it is invented, and writing fabricated
prose in someone's voice is not a trade this site should make to fill a page.
The index therefore renders an empty state that points at `/projects` and
`/now` instead.

**Content:** one `writing` collection, glob-loaded from
`src/content/writing/*.md`. Schema: `title`, `description`, `date`, `tags`,
`minutes`. `minutes` is hand-maintained — a computed reading time needs the
rendered body and would put a counter in the build for a number nobody checks.
Adding a post is one file; the index, the sidebar and the table of contents all
derive from the collection.

The mockup's search box is dropped: filtering an empty collection is a dead
control. Reinstate it once there are enough posts for it to do something.

**Mobile:** below 860px the sidebar becomes a header block and the post list is
dropped (the index already lists everything in the content column). The
article's table of contents is kept — a long article has no other way to be
navigated.

**Layout:**
```
┌──────────────────┬──────────────────────────────────────┐
│ ralvarez.dev     │  Writing                             │
│ [search...]      │  ──────────────────────────────────  │
│                  │  2026-05-20 · 8 min read             │
│ projects         │  Building a skill registry in Go     │
│ writing  ←active │  Lessons from rsk on caching and     │
│ now              │  versioning CLI tools.               │
│                  │                                      │
│ ● shipping rsk   │  2026-04-12 · 5 min read             │
│                  │  Why I switched from Bash to Go      │
│                  │  ...                                 │
└──────────────────┴──────────────────────────────────────┘
```

---

### `/writing/[slug]` — Article (x3)

Same layout. Sidebar switches from article list to **table of contents** for the current article.

The TOC is built from the `headings` Astro extracts at build time — no scroll
spy. Highlighting the current section needs JavaScript and an
`IntersectionObserver` to be correct; a static anchor list is right every time,
and this is a page with one already-deliberate piece of client JS (the theme
guard). Reinstate a scroll-spy only if an article is long enough to feel lost
in.

**Layout:**
```
┌──────────────────┬──────────────────────────────────────┐
│ ralvarez.dev     │  Building a skill registry in Go     │
│ [search...]      │  2026-05-20 · 8 min read             │
│                  │  ──────────────────────────────────  │
│ Contents         │                                      │
│  · The problem   │  ## The problem                      │
│  · Architecture  │  Skills scattered across machines    │
│  · Caching layer │  with no versioning or sharing...    │
│  · Lessons       │                                      │
│                  │  ## Architecture                     │
│ ← all articles   │  ...                                 │
└──────────────────┴──────────────────────────────────────┘
```

---

## Cross-cutting concerns

### Theme + font switcher

Present on every page. Persisted to `localStorage`.

- **Palette picker** — 7 options: Tokyo Night · Catppuccin Mocha · Nord · Dracula · Gruvbox Dark · Monochrome · Everforest Dark
- **Font picker** — 6 pairings: Inter + JetBrains Mono · IBM Plex Sans + IBM Plex Mono · Space Grotesk + Space Mono · DM Sans + Fira Code · Outfit + JetBrains Mono · JetBrains Mono only

**Implementation:**
```html
<!-- in Layout.astro <head>, before CSS — prevents flash on load -->
<script is:inline>
  (function () {
    var t = localStorage.getItem('ralvarez-theme') || 'tokyo-night';
    var f = localStorage.getItem('ralvarez-font')  || 'inter';
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-font', f);
  })();
</script>
```

All color and font tokens are CSS custom properties on `[data-theme]` and `[data-font]` selectors. Switching writes the attribute on `<html>` — no JS framework needed.

### Nav placement per layout

The nav is no longer per-layout. Every route starts with the same shared
`Masthead` — wordmark, the four page links and the palette picker — pinned to
`--shell`, so those never move between pages. Below it each route keeps its own
metaphor, and every route ends with the same shared `StatusBar` (where you are,
the palette, whether motion is on, how to open the console). This replaced the
earlier plan of one nav chrome per metaphor; `README.md` ("Shared shell") is the
source of truth.

Widths are two rungs in `global.css`, and `SiteFooter` takes one of them:

| Rung | Width | Routes |
|------|-------|--------|
| `--shell-narrow` | 820 | `/about` |
| `--shell` | 1100 | `/`, `/projects`, `/writing`, `/now` |

Chrome breakpoints are 640 (phone) and 900 (tablet) only; scene-internal
queries are not on that ladder.

What differs per route is the metaphor below the masthead, not the chrome:

| Route | Metaphor below the masthead |
|-------|------------------------------|
| `/` | Startup hero + lidar scene |
| `/projects`, `/projects/[slug]` | VS Code explorer + case study |
| `/now` | TUI dashboard |
| `/about` | Terminal session |
| `/writing`, `/writing/[slug]` | Sticky sidebar |

`/writing` is linked from the masthead today even though its index is empty;
whether it stays linked is open (ROADMAP item 12).

### Data source

All project data lives in **Astro content collections** (`src/content/projects/`). One `.md` file per project, with frontmatter.

**Decision: content collections, not the GitHub API.** `brief.md` originally
specified a live GitHub fetch at build time. Rejected: there are 3 public
projects, each with a hand-written description that reads better than generated
metadata, and a live fetch risks exposing private repos and unreviewed commits.

**What `task projects:sync` is, and is not.** It is not the live fetch that was
rejected: nothing is fetched at build time. It is a writer that a person
reviews. It only requests the repositories on `data/repos.json`; it reports
what GitHub says against each project file (private, renamed, archived,
homepage, language, topics, a push long after `updated`); `--write` applies
only `status: archived` and `demo`; `--scaffold` writes a draft file for an
allowed repo that has none. The summary, the sections, category, focus,
`pinned` and `updated` stay hand-written.

```yaml
---
name: ralvaskills
cli: rsk                    # the CLI is named differently from the repo
lang: Go
summary: >-
  Ever-growing collection of AI skills for OpenCode and Claude Code,
  enforcing strict clean architecture and professional standards.
status: active              # active | wip | archived
category: tooling           # tooling | robotics
tags: [go, cli, ai-tooling, skills]
updated: 2026-09-30
github: https://github.com/ralvarezdev/ralvaskills
demo: https://skills.ralvarez.dev
focus: >-                  # shown in the /now right panel
  Registry caching and version pinning across machines.
pinned: true                # home page featured section
---
```

The same collection feeds `/projects` (tree), `/projects/[slug]` (case study),
`/now` (list + focus panel), and the home page featured section — no
duplication. With 3 projects `pinned` is currently all of them; keep the field
so it means something if the list grows.

**Authoring constraints:**
- Never add a project that is not public. Automation Labs work and personal
  apps stay off the site entirely.
- `updated` is hand-maintained, not fetched. Treat it as "last time this was
  worth writing about", not a commit timestamp.

---

## Reference files

| File | Purpose |
|------|---------|
| `docs/README.md` | Doc map and source-of-truth rules |
| `docs/brief.md` | Design brief — palette, tone, content inventory |
| `docs/concept.md` | The chosen direction (x-series) |
| `docs/profile.md` | Personal content source of truth |
| `docs/site-architecture.md` | This file |
| `mockups/ui-proposals/2026-05-24/x7.html` | `/` — Home mockup |
| `mockups/ui-proposals/2026-05-24/x5.html` | `/projects` + `/projects/[slug]` — VS Code mockup |
| `mockups/ui-proposals/2026-05-24/x9.html` | `/now` — TUI dashboard mockup |
| `mockups/ui-proposals/2026-05-24/x1.html` | `/about` — terminal session mockup |
| `mockups/ui-proposals/2026-05-24/x3.html` | `/writing` + `/writing/[slug]` — sidebar mockup |
| `mockups/ui-proposals/2026-05-24/design-tokens.html` | All palettes + font pairings |
| `mockups/ui-proposals/2026-05-24/theme-switcher-demo.html` | Live theme + font switcher demo |
| `mockups/archive/2026-05-24/` | Superseded α/β/γ exploration — reference only, do not build |
| `mockups/claude-design/2026-10-07/handoff.md` | Workspace-redesign design spec |
