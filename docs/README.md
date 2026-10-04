# ralvarez.dev — docs

Design and content specification for the site. **No application code lives in
this folder** — the Astro site is at the repo root.

## Source-of-truth rules

These four files disagree with each other in places, because they were written
at different times. When they conflict, the leftmost file below wins.

| Precedence | File | Owns |
|-----------|------|------|
| 1 | `profile.md` | All personal content. Name, location, role, bio, projects, links. Never hardcode content from any other doc. |
| 2 | `concept.md` | Which visual direction was chosen and why. |
| 3 | `site-architecture.md` | Routes, layouts, data model, theme system. |
| 4 | `brief.md` | Design rationale: tone, palette, typography, discipline. Historical in places. |
| — | `archive/` | Superseded. Reference only. Never build from it. |

Mockups in `ui-proposals/` are **illustrations of intent, not content**. Their
copy is invented (26 fake projects, wrong city, "open to work" badge). Copy
comes from `profile.md`; the layout comes from the mockup.

## Files

### `profile.md`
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

### `ui-proposals/`
Five chosen mockups plus the token and switcher references. Open
`ui-proposals/variants/index.html` in a browser. See
`ui-proposals/README.md` for what each file is.

### `archive/`
Superseded α/β/γ exploration — 4 concept docs and 19 refinements. Kept for
design history. `archive/README.md` maps each file to what replaced it.

## Status

**Decided:** visual direction, stack, routes, data model, palette, typography,
audience posture, project inventory.

**Not decided:**
- Deployment target (Vercel / Cloudflare Pages / other)
- Component library — see below; the drift is now measured, not hypothetical
- `/uses` route, currently dropped

**Not started:** CI, deployment.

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
  component is a bug.
- **Shared UI shapes.** One way to draw each thing that repeats:
  a section heading is `hud/SectionLabel` (`| 01 NAME` plus a hairline; markdown
  headings in case studies copy it in CSS); a project status is `hud/StatusChip`;
  a tag is `Chip`; a link in prose is `.fx-prose a`, a contact or identifier link
  `.fx-link`, an action link `.fx-action`, a primary action `hud/Button`. Projects
  are listed with `sortProjects()` everywhere.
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
- **Single sources.** `src/lib/site.ts` is the profile data; `src/lib/fx/constants.ts`
  holds storage keys, attributes and bounds shared with the inline guards.

The earlier sections of this file describe the editorial build and are kept as
history. Where they disagree with the above, the above wins.

## Built so far

Routes live in `src/pages/`, components in `src/components/`, the projects
collection in `src/content/projects/`. `pnpm check` and `pnpm build` are clean;
`pnpm tokens:audit` gates the palette claims.

| Route | Layout | Source |
|-------|--------|--------|
| `/` | Startup landing | x7 |
| `/projects`, `/projects/[slug]` | VS Code explorer + case study | x5 |
| `/now` | TUI dashboard | x9 |
| `/about` | Terminal session | x1 |
| `/writing` | Sticky sidebar — index | x3 |
| `/writing/[slug]` | Sticky sidebar — article | x3 |

All six routes exist. `/writing` renders an empty state: the mockup's four
articles were invented and were not reproduced. Add a file to
`src/content/writing/` to publish.

**On the component-library question.** Six layouts are built and two primitives
have been extracted: `ProjectCard` (`/` and `/projects`) and `WritingLayout`
(`/writing` and `/writing/[slug]`). That is the honest signal: the layouts
genuinely do not want the same components. A nav bar on a terminal session is a
different object from a nav bar on a startup landing, and forcing a shared `Nav`
would produce a component with six optional props.

What is still duplicated: the site nav appears in three shapes — `/` and `/now`
as text links, `/about` as a footnote line, `/projects` as VS Code activity-bar
glyphs. Each matches its layout's metaphor, which is the point. The one that
should be revisited is the pair of text-link navs, which agree closely enough
that extraction would be honest rather than tidy.

**On mobile.** `/projects` drops its activity bar below 900px, `/now` collapses
its index into a horizontal scroller, and `/writing` turns its sidebar into a
header. All three are designed, not verified on a device.