# ralvarez.dev — Site Architecture

## Stack

- **Framework**: Astro
- **Fonts**: Inter + JetBrains Mono (default) — user-switchable
- **Palette**: Tokyo Night (default) — user-switchable
- **Theme persistence**: `localStorage` + `data-theme` / `data-font` on `<html>`

---

## Route map

| Route | Layout | Source mockup |
|-------|--------|---------------|
| `/` | Startup landing | x7 |
| `/projects` | TUI browser | x9 |
| `/projects/[slug]` | VS Code case study | x5 |
| `/now` | Full terminal session | x1 |
| `/writing` | Sticky sidebar — index | x3 |
| `/writing/[slug]` | Sticky sidebar — article | x3 |

---

## Pages

### `/` — Home (x7)

First impression. One job: communicate who you are and direct visitors to the right place.

**Sections (top to bottom):**
1. **Nav** — logo, links (`projects · writing · now`), theme picker, font picker
2. **Hero** — name, role, "currently shipping rsk", two CTAs (`View projects` → `/projects`, `Read case study` → `/projects/rsk`)
3. **Featured projects** — 3–4 pinned cards + "see all 26 →" link to `/projects`
4. **Activity** — 5-row terminal log of latest commits across all repos
5. **Now** — 1-paragraph blurb with a link to `/now`
6. **Footer** — email · github · linkedin · rss

---

### `/projects` — TUI browser (x9)

Full project browser. Keyboard-navigable and mouse-clickable.

**Layout:**
```
titlebar   26 projects · 12 active · 6 wip · 8 archived · shipping rsk v1.0
────────────────────────────────────────────────────────────────────────────
left panel (project list)     right panel (project detail)
──────────────────────────    ──────────────────────────────────────────────
▶ rsk          Go   active    name     rsk
  ralvaskills  YAML active    lang     Go
  devkit       Rust active    version  v0.3.1
  ...                         stars    ⭐ 42
  ── wip ──                   status   ● active
  rsk-v2       Go   wip       tags     go · cli · claude-code
  ...
  ── archived ──              A skill registry CLI for Claude Code.
  old-cli      Go   arch      Cache, version, and share reusable
                              AI skills across machines.

                              [r] readme  [c] case study  [g] github
────────────────────────────────────────────────────────────────────────────
activity strip   5 latest commits across all projects
────────────────────────────────────────────────────────────────────────────
[j/k] navigate  [/] filter  [enter] open  [tab] panel  [g] github  [q] quit
```

**Grouping:** `status → category`
- Status: `active` · `wip` · `archived`
- Category: `cli-tools` · `web` · `experiments`

**Interactions:**
- Selecting a row updates the detail panel
- Pressing `enter` or clicking "case study" navigates to `/projects/[slug]`
- `/` opens an inline filter input
- `g` opens GitHub in a new tab

---

### `/projects/[slug]` — Case study (x5)

Per-project deep dive. The file explorer tree lets visitors jump between projects without returning to `/projects`.

**Layout:**
```
titlebar   ralvarez.dev — [project name]
tab bar    [rsk.go ×]  [README.md ×]  [bench_test.go ×]
────────────────────────────────────────────────────────
file tree (all 26 projects)    editor pane
─────────────────────────────  ─────────────────────────
▶ active                       // rsk — case study
  ▾ cli-tools                  // lang: Go · v0.3.1 · ⭐ 42
  → rsk.go        ← active
    ralvaskills.yaml            The problem I was solving,
    clikit.go                   the architecture, caching
  ▾ web                        layer design, benchmarks,
    ralvarez.dev.astro          and lessons learned.
    ...
  ── wip ──
  ...
                               breadcrumb: projects › active › cli-tools › rsk.go
────────────────────────────────────────────────────────
statusbar   ⎇ main  ●  Go  ·  active  ·  Ln 1  UTF-8
```

**Content per project:**
- Metadata header (language, version, stars, status, tags, links)
- Problem statement
- Architecture / technical decisions
- Code snippets where relevant
- Benchmarks or results
- Lessons learned
- Links (GitHub, live demo if applicable)

---

### `/now` — About / Now (x1)

Personal page. The terminal IS the page — no nav chrome. Static, updated manually.

**Terminal session:**
```
$ whoami
Ramon Alvarez — backend developer, Go · Rust · TypeScript
Madrid · open to remote work

$ cat about.md
I build CLI tools and developer tooling for the AI-native era.
Background in backend systems. Obsessed with ergonomics,
discoverability, and zero-to-useful time.

$ cat now.md
Shipping rsk v1.0 — registry caching and worktree support.
Building this site in Astro. Reading: ...
Next: public registry at registry.rsk.dev.

$ tail -n 5 ~/activity.log
2026-05-22  rsk         v0.3.1  patch release
2026-05-18  ralvaskills commit  add go-refactor skill
2026-05-10  rsk         v0.3.0  registry caching
2026-04-28  rsk         commit  cache invalidation fix
2026-04-15  rsk         v0.2.0  worktree support▌
```

---

### `/writing` — Article index (x3)

Sidebar fixed, content scrolls. Sidebar shows search + nav + article list.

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

| Layout | Nav style |
|--------|-----------|
| x7 Home | Full nav bar — logo + links + pickers |
| x9 TUI | Titlebar — aggregate stats + pickers |
| x5 VS Code | Window titlebar + tab bar + statusbar |
| x1 Terminal | No nav — terminal fills the viewport |
| x3 Sidebar | Sidebar contains logo + nav + pickers |

### Data source

All project data lives in **Astro content collections** (`src/content/projects/`). One `.md` or `.mdx` file per project, with frontmatter:

```yaml
---
name: rsk
lang: Go
version: v0.3.1
stars: 42
status: active          # active | wip | archived
category: cli-tools     # cli-tools | web | experiments
tags: [go, cli, claude-code, ai-tooling]
updated: 2026-05-22
github: https://github.com/ralvarez/rsk
pinned: true            # shows on home page featured section
---
```

The same collection feeds `/projects` (TUI list), `/projects/[slug]` (VS Code case study), and the home page featured section — no duplication.

---

## Reference files

| File | Purpose |
|------|---------|
| `docs/brief.md` | Design brief — palette, tone, content inventory |
| `docs/concepts.md` | Three concept directions α / β / γ |
| `docs/site-architecture.md` | This file |
| `docs/ui-proposals/variants/x7.html` | Home mockup |
| `docs/ui-proposals/variants/x9.html` | Projects TUI mockup |
| `docs/ui-proposals/variants/x5.html` | Case study VS Code mockup |
| `docs/ui-proposals/variants/x1.html` | Now / terminal mockup |
| `docs/ui-proposals/variants/x3.html` | Writing sidebar mockup |
| `docs/ui-proposals/variants/design-tokens.html` | All palettes + font pairings |
| `docs/ui-proposals/variants/theme-switcher-demo.html` | Live theme + font switcher demo |
