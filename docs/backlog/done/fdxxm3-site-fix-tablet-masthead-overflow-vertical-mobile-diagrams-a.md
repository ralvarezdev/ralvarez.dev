---
title: 'Site: fix tablet masthead overflow, vertical mobile diagrams, and HUD sidebar styling'
priority: p2
section: ralvarez-dev
topics:
    - site
    - ux
    - responsive
---
Fixes three responsive and visual polish issues reported on 2026-12-26:

- Tablet `Masthead` (`src/components/Masthead.astro`): switched fixed `height: var(--mast-h)` to `min-height: var(--mast-h)`, added `flex: none; white-space: nowrap;` on `.wordmark`, `min-width: 0` on `.mast-right`, and `flex: none` on `.mast-tools`; added `<= 1024px` single-row tablet layout with compact swatch `ThemePicker` and hidden `⌘K`; moved the two-row phone layout to `<= 720px`.
- Native vertical mobile diagrams (`src/views/ColophonView.astro`, `src/components/landing/PlatformFlow.astro`, `src/components/ProjectDiagram.astro`, `src/views/ProjectView.astro`): replaced horizontal scroll/crop on phones with native vertical animated SVGs/stages, curved Bezier bridges, odd-trailing-card full-width spanning, responsive `ralvagym` sparkline, and synced mobile/desktop inspector and Pause controls (`0.0 KB` added JS).
- Custom HUD sidebar and scrollbars (`src/styles/global.css`, `src/components/Explorer.astro`, `src/components/Workspace.astro`): added token-based thin scrollbars adapting to all 10 palettes, dot-grid `Explorer` backdrop, `| EXPLORER [11]` header tick/count badge, geometric CSS HUD markers, `projects/` vertical tree guide with live status dots, AA-compliant `--fg-muted` counts/labels, and an accented mobile drawer.

Done (2026-12-26): Verified via `task verify` (12/12 green), `task verify:visual` (14 routes × 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA at `1440px` and `390px`), `task size` (`0.0 KB` added JS), and 10 responsive Chromium screenshots (`320–1440px` Masthead check + mobile diagrams + HUD sidebar).
