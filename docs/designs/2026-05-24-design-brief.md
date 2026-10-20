---
status: active
project: ralvarez.dev
date: 2026-05-24
related: []
---

# ralvarez.dev — design brief

> **Scope.** Durable design *rationale*: purpose, tone, palette, typography,
> layout discipline. It does **not** hold the visual direction (see
> `concept.md`) or the routes (see `site-architecture.md`).
>
> **Sections 2 and 3 are superseded** and carry inline notes about what changed.
> Read them for the reasoning, not for the specification.

Locked output of the website-concept-architect walkthrough. This file is the
brief for the implementation skill (`ui-ux-architect` / `frontend-design`).

---

## 1. Purpose (Stage 1)

- **Portfolio / showcase** — work artifacts are the spine of the site
- **Writing hub** — essays / blog as a secondary axis (deferred at launch)

The site exists to (a) prove what the owner ships and (b) host long-form writing
that compounds over time. Portfolio is the primary; writing is the growth bet.

## 2. Audience (Stage 2) — superseded, kept for history

Originally specified as:

- **Primary: Recruiters / clients** — fast skim, credentials-first, low jargon,
  contact obvious. The homepage is optimized for this audience.
- **Secondary: Fellow devs / peers** — assumes shared vocab, tolerates density,
  code samples land. Accommodated on subpages and through tone.

**The decision that shipped is inverted: peers are primary.** Per `profile.md`,
the owner is not looking for work; the site's job is to build and expose the
portfolio. Consequences:

- Density and dev vocabulary lead. Nothing is softened for a non-technical reader.
- The contact path stays (`inquiries@ralvarez.dev`) but is not a hero CTA.
- No "open to work" or "available for hire" language anywhere on the site.
- Credentials still appear — thesis, robotics competitions, Automation Labs role
  — as evidence of what has been shipped, not as an application.

## 3. Content inventory (Stage 3)

| # | Section              | Source / status                                            |
|---|----------------------|------------------------------------------------------------|
| 1 | About / bio          | **Hand-written** from `profile.md` (EN + ES)               |
| 2 | Projects index       | **Content collection** — 3 public projects, hand-curated   |
| 3 | Project case studies | `[deferred]` — to be written for `ralvaskills`, `vtitan`, `klevor` |
| 4 | Essays / blog        | `[deferred]` — no posts at launch                          |
| 5 | Resume / CV PDF      | `[deferred]` — link out to PDF when available              |
| 6 | Contact              | `inquiries@ralvarez.dev` + GitHub + LinkedIn — no form      |
| 7 | RSS / Atom feed      | Plumbing — auto-generated when essays exist                |
| 8 | Now page             | **Hand-written** paragraph + activity log                  |
| 9 | Uses page            | `[deferred]` — content already exists in `profile.md` § Uses |

Notes:
- **Superseded:** rows 1, 2 and 8 originally specified GitHub API fetching at
  build time. Rejected — see `concept.md` § Posture corrections. The site
  carries 3 hand-vetted public projects; a live GitHub fetch would expose
  private repos and unreviewed metadata. Automation Labs work never appears.
- Deferred sections are routed but not linked from the homepage until they have
  content — empty pages are worse than missing pages. `/writing` and `/uses`
  both fall in this bucket, which is a live risk: two of the five chosen
  layouts (x3, plus the nav slot for uses) may have nothing to render at launch.

> **Update (2026-10).** The visual direction is now a cyberpunk HUD vocabulary
> (see `README.md` § Direction update). The three adjectives below still hold:
> *minimal* now means no decoration that is not a label, a frame or a status,
> and the editorial archetype in §5 is superseded for layout and colour.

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
- Deployment (Vercel, Cloudflare Pages, etc.)
- GitHub API endpoints and caching — **moot**, the API is no longer a content source

## 7. Hand-off

This brief feeds:
- `ui-ux-architect` — for design tokens, components, the four required states (default, hover, active, disabled), accessibility decisions
- `frontend-design` / built-in equivalents — for production code

**Resolved since this brief was locked:** the framework is **Astro** (chosen in
`site-architecture.md`), and the visual direction is the **x-series**, recorded
in `concept.md`. Those two files plus `profile.md` are the implementer's spec.
This brief is the rationale behind them, not the spec.
