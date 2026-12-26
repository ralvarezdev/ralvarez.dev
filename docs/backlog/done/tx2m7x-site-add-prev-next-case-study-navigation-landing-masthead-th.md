---
title: 'Site: add prev/next case-study navigation, landing masthead theme picker, and projects URL filter sync'
priority: p2
section: ralvarez-dev
topics:
    - site
    - ux
    - navigation
---
Implements three navigation and ergonomics upgrades from the 2026-12-26 deep review:

- `ThemePicker` + landing `Masthead` (`src/components/ThemePicker.astro`, `src/components/Masthead.astro`): remove duplicate `id="font-label"` / `aria-labelledby`, add `.trigger-swatch` and accessible `.sr` prefix, fix mobile downward panel alignment (`right: 0; left: auto;`), and mount a compact `ThemePicker` beside the console trigger in the landing masthead.
- Case-study pager (`src/components/CaseStudy.astro`, `src/views/ProjectView.astro`): add zero-JS adjacent Previous / Next project navigation links at the bottom of `/projects/[slug]`.
- `/projects` filters (`src/components/ProjectGrid.astro`): sync active category with `?category=` URL query parameter via `history.replaceState` and add `ArrowLeft` / `ArrowRight` / `Home` / `End` roving focus across filter pills.

Done (2026-12-26): Verified via `task verify` (12/12 green), `task verify:visual` (14 routes × 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA incl. `wcag21a`/`wcag22a` + scrolled Console check passed), and 14 Chromium verification screenshots.
