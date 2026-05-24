# ralvarez.dev — design brief

Locked output of the website-concept-architect walkthrough.
This file is the durable design rationale and the brief for the
implementation skill (`ui-ux-architect` / `frontend-design`).

It does **not** specify a single concept — see `concepts.md` for proposals.
This file holds only the decisions that are shared across all proposals.

---

## 1. Purpose (Stage 1)

- **Portfolio / showcase** — work artifacts are the spine of the site
- **Writing hub** — essays / blog as a secondary axis (deferred at launch)

The site exists to (a) prove what the owner ships and (b) host long-form writing
that compounds over time. Portfolio is the primary; writing is the growth bet.

## 2. Audience (Stage 2)

- **Primary: Recruiters / clients** — fast skim, credentials-first, low jargon,
  contact obvious. The homepage is optimized for this audience.
- **Secondary: Fellow devs / peers** — assumes shared vocab, tolerates density,
  code samples land. Accommodated on subpages and through tone.

Implication: 30-second scan must convey "this person ships polished tooling and
can be hired." Peer-flavored signals (mono accents, terminal motifs, RSS feed,
uses page) are layered *over* the recruiter-first skeleton, not in place of it.

## 3. Content inventory (Stage 3)

| # | Section                  | Source / status                                            |
|---|--------------------------|------------------------------------------------------------|
| 1 | About / bio              | **GitHub-sourced** (use GH profile bio + README)           |
| 2 | Projects index           | **GitHub-sourced** via GitHub API token (filter by topic / pin) |
| 3 | Project case studies     | `[deferred]` — case studies for `rsk`, `ralvaskills` to be written |
| 4 | Essays / blog            | `[deferred]` — no posts at launch                          |
| 5 | Resume / CV PDF          | `[deferred]` — link out to PDF when available              |
| 6 | Contact                  | Email + GitHub + LinkedIn — no contact form                |
| 7 | RSS / Atom feed          | Plumbing — auto-generated when essays exist                |
| 8 | Now page                 | **Hybrid** — hand-written paragraph + GitHub activity feed |
| 9 | Uses page                | `[deferred]`                                               |

Notes:
- "GitHub-sourced" means the site fetches live from the GitHub API at build time
  (or via ISR / edge cache). A token is required for higher rate limits.
- "Hybrid" Now page: one human sentence at the top, an auto-rendered activity
  log below.
- Deferred sections are routed but not linked from the homepage until they have
  content — empty pages are worse than missing pages.

## 4. Tone & personality (Stage 4)

Three adjectives, ordered by weight:

- **minimal** — whitespace > ornament; one accent color used precisely beats three
- **polished** — trust signal for recruiters; rules out "raw HTML / default styles"
- **confident** — voice states what is shipped; no self-deprecating throat-clearing

Adjectives intentionally NOT picked: dense, playful, warm, raw, intimate,
experimental, contemplative, self-deprecating. These are filters for any future
copy or visual choice.

## 5. Visual direction (Stage 5)

### Primary archetype: **Editorial / Swiss**

Strong typography, grid-based, generous whitespace, monospace used as accent.
Type does most of the work. References: `rauno.me`, `paco.me`, `linear.app`.

### Color palette: **Tokyo Night**

A code-editor palette adapted to web. Tokyo Night provides mood and accent
colors but NOT a layout system — the editorial archetype above provides layout.

Suggested token mapping (concept proposals may override):

| Token        | Tokyo Night source       | Use                                  |
|--------------|--------------------------|--------------------------------------|
| `bg`         | `#1a1b26` (base bg)      | page background                       |
| `bg-elev`    | `#24283b` (storm bg)     | terminal blocks, cards                |
| `fg`         | `#c0caf5` (foreground)   | body text                             |
| `fg-muted`   | `#a9b1d6` (foreground)   | secondary text                        |
| `fg-faint`   | `#565f89` (comments)     | timestamps, dividers, metadata        |
| `accent`     | `#7aa2f7` (blue)         | links, primary CTA                    |
| `accent-2`   | `#bb9af7` (purple)       | terminal prompt sigils, section heads |
| `accent-3`   | `#7dcfff` (cyan)         | code, inline mono                     |
| `warn`       | `#e0af68` (yellow)       | sparingly — current/active states     |
| `success`    | `#9ece6a` (green)        | sparingly — release / shipped tags    |
| `danger`     | `#f7768e` (red)          | sparingly — error / archived          |

### Terminal motif

Terminal styling is used as a **component**, not the whole page. Where it lives
varies by concept (see `concepts.md`). Common rules across proposals:

- Terminal blocks use `bg-elev` background, monospace font, optional faux prompt sigil
- Terminal blocks may include faux command prompts (`$ ls`, `> whoami`) but content
  inside is real, not parodied
- Outside terminal blocks, the rest of the page uses a sans-serif type stack with
  monospace reserved for: code, timestamps, project version numbers

### Typography

- **Sans:** `Inter`, `IBM Plex Sans`, or system stack — pick one in implementation
- **Mono:** `JetBrains Mono`, `IBM Plex Mono`, or `Berkeley Mono` (paid) — used in
  terminal blocks, code, timestamps, version tags
- Body line-length capped at ~70ch
- Type scale: modest (e.g. 16/18/24/32/48) — no monster heroes

### Layout

- Max content width ~720-800px for reading content
- Wider layouts (e.g. projects grid) may extend to ~1100px
- Single-column on mobile; layout shifts are explicit, not magical reflow

## 6. Out of scope for this brief

- Specific component library (shadcn, Radix, headless components) — `ui-ux-architect` picks
- Framework (Next.js, Astro, SvelteKit, etc.) — `frontend-design` picks
- Deployment (Vercel, Cloudflare Pages, etc.)
- CMS or content-source decisions beyond "GitHub API + Markdown files"
- Specific GitHub API endpoints / caching strategy

## 7. Hand-off

This brief feeds:
- `ui-ux-architect` — for design tokens, components, the four required states (default, hover, active, disabled), accessibility decisions
- `frontend-design` / built-in equivalents — for production code

The chosen concept (one of α/β/γ in `concepts.md`) becomes `docs/concept.md`
and is the spec the implementer builds against.
