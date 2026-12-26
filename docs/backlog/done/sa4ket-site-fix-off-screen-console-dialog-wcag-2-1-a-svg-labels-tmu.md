---
title: 'Site: fix off-screen console dialog, WCAG 2.1 A SVG labels, tmux Pane 2 overflow, Explorer nav, and summary backticks'
priority: p1
section: ralvarez-dev
topics:
    - site
    - a11y
    - bugs
---
Fixes the five defects found during the 2026-12-26 deep UI/UX and axe-core review:

- Console `<dialog>` (`src/components/Console.astro`): `.fx-frame` sets `position: relative`, coercing Top Layer dialog positioning to `absolute` at `y = 0` when the page is scrolled. Add explicit `position: fixed; inset: 0;` to `dialog.fxc` and `dialog.fxp`.
- Interactive SVG labels (`src/components/ProjectDiagram.astro`, `src/components/landing/PlatformFlow.astro`): remove colon mismatches in `aria-label` so WCAG 2.5.3 (`label-content-name-mismatch`) passes on all 9 `ProjectDiagram` routes and `/`. Add mobile-only horizontal scroll hints.
- `/play/tmux/` (`src/components/scenes/TmuxSession.astro`): add `overflow: hidden` on `.pane`, scrollable `.plist` (`flex: 0 1 48%`), preserve `.details` (`min-height: 110px`), enforce `min-height: 24px` on `.detail a`, filter status windows via `getNavRoutes()`, and avoid `.hints` collisions at narrower desktop widths.
- Workspace `Explorer` (`src/components/Explorer.astro`): add missing `robotics` and `colophon` entries and reset mobile drawer `height: 100dvh`.
- Frontmatter summaries (`src/content/projects/ralvabacklog.md`, `src/content/projects/ralvaskills.md`): remove literal backticks from plain-text `summary` fields.
- Visual/a11y gate (`scripts/verify-visual.mjs`): add `/play/tmux`, `/memorial`, `/writing`, `/404.html`, add `wcag21a` and `wcag22a` axe tags, and add a scrolled Console dialog visibility regression check.

Done (2026-12-26): Verified via `task verify` (12/12 green), `task verify:visual` (14 routes × 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA incl. `wcag21a`/`wcag22a` + scrolled Console check passed), and 14 Chromium verification screenshots. Also replaced `aria-label` on `.mast-cmd` with `.sr` text and added `tabindex="0"` + `aria-label="Terminal output"` on `/play/tmux` `.term`.
