# ui-proposals

High-fidelity HTML mockups. Open `2026-05-24/index.html` in a browser.

**These are illustrations of intent, not content.** Every mockup's copy is
invented — 26 fake projects, the wrong city, an "open to work" badge that
contradicts `../../docs/profile.md`. Layout comes from these files; all copy comes from
`profile.md`.

## `2026-05-24/` — the chosen set

All files are under `2026-05-24/`.

Mapped to routes in `../../docs/site-architecture.md`.

| File | Route | Archetype |
|------|-------|-----------|
| `x7.html` | `/` | Startup landing — mesh gradient, perspective grid, giant display name |
| `x5.html` | `/projects` + `/projects/[slug]` | VS Code — titlebar, tab strip, file tree, editor pane, statusbar |
| `x9.html` | `/now` | TUI dashboard — lazygit/k9s, project list + detail + activity strip |
| `x1.html` | `/about` | Full terminal session — scanlines, pure mono, no nav chrome |
| `x3.html` | `/writing` + `/writing/[slug]` | Sticky sidebar — index and article |
| `design-tokens.html` | — | Palettes and font pairings (reference; the site has since added three cinematic palettes) |
| `theme-switcher-demo.html` | — | Live theme + font switching reference |
| `index.html` | — | Gallery of the above |

`x3.html` supplies the sidebar layout for `/writing`. Its four articles are
invented and were not reproduced — see below.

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
- **`/writing` keeps the sidebar's table of contents on mobile but drops the
  post list.** Below 860px the rail becomes a header. The index already lists
  every post in the content column, so repeating it is noise; a long article
  has no other way to be navigated.
- **`/writing/[slug]` has no scroll-spy.** The table of contents is a static
  list of the headings Astro extracts at build time. Highlighting the current
  section needs JavaScript to be correct, and a static anchor list is right
  every time.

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
- **`x3.html`** — four articles with titles, excerpts, reading times and dates.
  None were ever written. The built `/writing` renders an empty state instead:
  inventing prose in someone's voice is the one failure this site cannot
  afford, and an archive of posts that do not exist says nothing true about
  whoever made it. The sidebar's search box is also gone — filtering an empty
  collection is a dead control. Its `shipping rsk v1.0` chip is dropped too;
  nothing tracks a version number. Dropped for the same reason as x9's
  fabricated releases.
- **`x5.html`** — the activity bar's gear icon points at `Settings`, which does
  not exist. Replaced with real destinations rather than kept as a dead link.

## Archived

The α/β/γ concepts and their 19 refinements are in `../archive/2026-05-24/`. Reference
only.