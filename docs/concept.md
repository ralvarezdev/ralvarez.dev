# ralvarez.dev — Concept (chosen)

> Source of truth for the visual direction. Supersedes `../mockups/archive/2026-05-24/concepts.md`.
> Content lives in `profile.md`. Routes and data model live in
> `site-architecture.md`.

## The decision

The three proposals in `../mockups/archive/2026-05-24/concepts.md` (α / β / γ) varied on **how much
terminal motif** to use and **where** it lands, all inside one shared
editorial skeleton. They were useful for settling tone and palette, but all
three proposed the *same page architecture*: one editorial homepage with
terminal accents.

A fourth pass — the **x-series** in `../mockups/ui-proposals/2026-05-24/` — explored
radically different archetypes instead: the page layout itself changes per
route. `/` is a startup landing page, `/projects` is a VS Code window, `/now`
is a lazygit-style TUI, `/about` is a full terminal session, `/writing` is a
docs-site sidebar. One continuous metaphor — *"this is a developer's
tooling, shown as tooling"* — expressed through five different interface
languages.

**The x-series is chosen.** It is the more interesting and more coherent
result, and it makes the dev signal structural rather than decorative: you
don't read about the terminal aesthetic, you browse the portfolio *in* it.

### Chosen variants

| Route | Variant | Archetype |
|-------|---------|-----------|
| `/` | `../mockups/ui-proposals/2026-05-24/x7.html` | Startup landing — mesh gradient, perspective grid, giant display name |
| `/projects`, `/projects/[slug]` | `../mockups/ui-proposals/2026-05-24/x5.html` | VS Code — titlebar, tab strip, file tree, editor pane, statusbar |
| `/now` | `../mockups/ui-proposals/2026-05-24/x9.html` | TUI dashboard — lazygit/k9s, project list + detail pane + activity strip |
| `/about` | `../mockups/ui-proposals/2026-05-24/x1.html` | Full terminal session — scanlines, pure mono, no nav chrome |
| `/writing`, `/writing/[slug]` | `../mockups/ui-proposals/2026-05-24/x3.html` | Sticky sidebar docs layout |
| *(tokens)* | `../mockups/ui-proposals/2026-05-24/design-tokens.html` | All 7 palettes, all 6 font pairings |
| *(switcher)* | `../mockups/ui-proposals/2026-05-24/theme-switcher-demo.html` | Live theme + font switching reference |

Everything else is in `../mockups/archive/2026-05-24/`. Do not build from it.

## What carried over from α / β / γ

The x-series changed *layout*. It did not change *taste*. These still hold and
are inherited from `brief.md`:

- **Editorial / Swiss** as the underlying discipline: strong type scale,
  grid-based, generous whitespace, mono as accent.
- **Tokyo Night** as the default palette, with 6 alternatives.
- **Terminal as a component, not the page** — except on `/about`, where the
  terminal *is* the page by design.
- **Tone**: minimal, polished, confident. Not dense, playful, warm, raw,
  experimental, or self-deprecating.

## Posture corrections made at reconciliation

Three things changed when this was reconciled against `profile.md`:

1. **Audience is peer-first, not recruiter-first.** `brief.md` was written
   optimizing for recruiters, when the actual goal is exposure and portfolio
   credibility, not hiring. Density and dev vocabulary are allowed to lead.
   Nothing on the site should read as "I am looking for a job."

2. **Project data is hand-curated, not GitHub-API-fed.** There are exactly
   **3 public projects**. A live GitHub fetch would leak private work and
   produce metadata nobody vetted. Content collections, one file per project.

3. **The 26-project fiction is gone.** The x-variants were mockups with
   placeholder rows (`devkit`, `llm-bench`, `agent-runner`, and `rsk` listed
   separately from `ralvaskills`). All of that is invented. Real trees have
   3 entries: `ralvaskills`, `vtitan`, `klevor`. See
   `site-architecture.md` for the corrected counts.

## What this costs

- **The five layouts do not share a component library.** Each archetype has
  its own chrome. Shared primitives (type scale, spacing, buttons, the
  theme picker) must be extracted deliberately or they will drift five ways.
- **Mobile is not solved by any of these mockups.** VS Code chrome and TUI
  keybinding bars are desktop concepts. Mobile behavior is unspecified and is
  a real design task, not a pass-through.
- **Five visual languages is a lot of surface for a 3-project portfolio.** The
  justification is the metaphor; if `/writing` stays deferred indefinitely,
  x3 is building against a route that may never ship content.

## Build order implication

`/about` (x1) is the natural first route: self-contained, no shared state, no
data dependency. The theme layer comes before any route, since all five
layouts read from the same tokens.