---
title: 'Site: fix tokens.css :root cascade, Explorer contrast, wordmark gap, ThemePicker SSR, link contrast, and Home view-transitions'
priority: p0
section: ralvarez-dev
topics:
    - site
    - tokens
    - a11y
---
Findings from [2026-12-29 deep review](../../reviews/2026-12-29-deep-responsive-design-and-motion-review.md):

- `src/styles/tokens.css`: moved `:root, [data-theme="monochrome"]` above `[data-theme="tokyo-night"]` and `:root, [data-font="ibm"]` above `[data-font="inter"]` so equal-specificity rules stop silently overriding 5 palettes and `Inter`; locked with regression tests in `tests/themes.test.ts`.
- `src/components/Explorer.astro`: active row uses `background: var(--bg)` with `color: var(--fg)` and `.ex-count { color: var(--fg); }` (fixing 7 WCAG AA contrast failures across 5 palettes); later split the `projects/` disclosure button from the sibling link to clear `axe [nested-interactive]` across all 12 workspace routes.
- `src/components/Masthead.astro`: wrapped `ralvarez.dev` inside a single `<span>` so flex gap no longer splits `ralvarez . dev`.
- `src/components/ThemePicker.astro`: derived SSR trigger text from `DEFAULT_THEME` (`Monochrome`) instead of hardcoded `"Tokyo Night"`.
- Added persistent subtle underlines (WCAG 1.4.1) on inline links across `WritingIndexView`, `EngineeringDossier`, `SystemsShowcase`, `BuildsShowcase`, `MemorialView`, and `ColophonView`.
- `src/components/landing/SystemsShowcase.astro`: aligned view-transition names to `proj-status-*` / `proj-title-*` to match `ProjectGrid` and `CaseStudy`.
- `scripts/verify-visual.mjs`: extended to verify all 10 palettes produce unique `--bg|--accent`, `inter` overrides `ibm`, `/projects` passes `color-contrast` across 6 key palettes, and JS-off `ThemePicker` reads `"Monochrome"`.

Verified with `task verify` (12/12 green) and `scripts/verify-visual.mjs` (`14 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA passed`).
