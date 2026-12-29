---
title: 'Site: typography scale, IBM Plex Mono 700, unified casing, Monolith RA footer, visible case-study h1, and component polish'
priority: p1
section: ralvarez-dev
topics:
    - site
    - typography
    - ui
---
Findings from [2026-12-29 deep review](../../reviews/2026-12-29-deep-responsive-design-and-motion-review.md):

- Added IBM Plex Mono weight `700` via `scripts/build-fonts.mjs` (`src/styles/fonts/ibm.css`) to eliminate faux-bold, while keeping `/` preloaded fonts at `36.4 KB` (`Base.astro`).
- Promoted interactive buttons, tabs, pills, and controls from `--fs-micro` (`11px`) to `--fs-small` (`12px`) across landing and workspace views; raised `.pd-mkind-badge` from `9px` to `--fs-micro`; replaced ad-hoc `clamp()` heading rules with `--fs-h1` / `--fs-h2` tokens; capped summary lines at `var(--measure)`.
- Unified casing across `BusScene`, `LandingHero`, `StatusBar`, `PlatformFlow`, `ProjectDiagram`, `ColophonView`, `RoboticsView`, `AboutView`, `LandingFooter`, and `TmuxSession`.
- Exposed a visible `<h1>` in `CaseStudy.astro` (adding `hideTitle` to `IdeLayout.astro` and `ProjectView.astro`), softened Monochrome resting chips in `EngineeringDossier.astro`, left-aligned compact `NameSignal`, split `ProjectGrid` metadata cleanly, fixed `margin-left: 0.3em` on inline-flex arrow pseudo-elements, ordered `wro-2025` SVG rays behind `Pi 5`, centered `NotFoundView` action buttons, and cleared mobile `NameSignal` corner brackets (`padding-bottom: 38px`).

Verified with `task verify` (incl. `fonts:check`), `scripts/verify-visual.mjs`, and direct Playwright screenshot inspection.
