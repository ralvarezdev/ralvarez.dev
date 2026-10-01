# ui-proposals

High-fidelity HTML mockups. Open `variants/index.html` in a browser.

**These are illustrations of intent, not content.** Every mockup's copy is
invented — 26 fake projects, the wrong city, an "open to work" badge that
contradicts `../profile.md`. Layout comes from these files; all copy comes from
`profile.md`.

## `variants/` — the chosen set

Mapped to routes in `../site-architecture.md`.

| File | Route | Archetype |
|------|-------|-----------|
| `x7.html` | `/` | Startup landing — mesh gradient, perspective grid, giant display name |
| `x5.html` | `/projects` + `/projects/[slug]` | VS Code — titlebar, tab strip, file tree, editor pane, statusbar |
| `x9.html` | `/now` | TUI dashboard — lazygit/k9s, project list + detail + activity strip |
| `x1.html` | `/about` | Full terminal session — scanlines, pure mono, no nav chrome |
| `x3.html` | `/writing` + `/writing/[slug]` | Sticky sidebar docs layout |
| `design-tokens.html` | — | All 7 palettes, all 6 font pairings |
| `theme-switcher-demo.html` | — | Live theme + font switching reference |
| `index.html` | — | Gallery of the above |

`x3.html` is deferred — `/writing` has no content. Do not build it until there
is an article to put in it.

## Layout decisions taken during the build

Where a mockup's interaction did not survive contact with real constraints, the
mockup lost. Each of these is reversible; each has a reason.

- **`/now` shows all three focus panels instead of one at a time.** The
  mockup swaps a single detail panel. Doing that without JS means
  `display: none` on the other two, which puts their content — the focus
  narrative, the reason the page exists — out of reach for keyboard and screen
  reader users. An intermediate version used radio inputs plus `:has()`, which
  gave real arrow-key selection but kept the accessibility defect. With three
  projects, showing all three is also simply better. The left list is now an
  anchor nav and `:target` marks the panel you jumped to.
- **`/now` per-project CSS is generated from the collection.** Hand-writing
  `#now-vtitan` selectors means they silently stop matching when a fourth
  project is added — the same failure mode that produced the 26-project
  mockup.
- **`/projects` drops the activity bar below 900px.** IDE chrome has no phone
  equivalent; the explorer becomes a disclosure above the editor. Designed, not
  verified on a device.

## Known content errors in the mockups

Do not carry these into production:

- **`x7.html`** — hero badge reads `open to work · backend / infra`. Profile
  says not looking for work. Also lists 4 projects, two of which
  (`devkit`, `agent-runner`) do not exist.
- **`x5.html`** — 26 projects in the file tree; lists `rsk` separately from
  `ralvaskills` when it is the CLI for that project.
- **`x9.html`** — 26 projects across active/wip/archived. Real count is 3, all
  active. Its detail panel carries `⭐ 42` stars and `v0.3.1` version numbers,
  and the activity strip invents commit messages and release tags. None of that
  is tracked anywhere, so `/now` renders `updated` dates and nothing else.
  Its `[j] [k] [/] [?] [q]` bar is for a process that is not running behind a
  URL; the built route's status bar only advertises what actually works.
  Its single-swap detail panel became three stacked panels — see below.
- **`x1.html`** — `whoami` says "Madrid · open to remote work". Real location
  is Maracaibo, Venezuela.

## Archived

The α/β/γ concepts and their 19 refinements are in `../archive/`. Reference
only.