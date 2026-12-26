---
title: 'Site: fix axe violations (nested-interactive, region, target-size)'
priority: p1
section: ralvarez-dev
topics:
    - site
---
axe reports `nested-interactive` (3, serious), `region` (1) and `target-size` (3 on desktop, 5 on mobile) on the home page in both themes. Acceptance: axe clean in light, dark, desktop and mobile; add the check to the test suite.

Source: [estate review, section 11](../../../../claude-design/docs/reviews/2026-11-21-landing-pages-estate-review.md#11-measured-results).

Progress (est/rdev, 2026-11-21): fixed. Before: nested-interactive 3, region 1, target-size 3 (home, 1440). After: axe clean on home at 1440 and 390 (dark only; the site has no light theme). Changes: project rows are plain options (`data-href`, no `<a>` inside `role=option`), status bar is a `<footer>`. Still open: acceptance asks for the axe check in the test suite; that needs a browser runner (playwright-core and axe-core live outside this repo). Owner decision: add them as devDependencies.

Closed (2026-12-26, feat/landing-showcase): real `axe-core@4.14.1` WCAG 2.2 AA audit now runs inside `task verify:visual` with zero new dependencies; fixed `.pf-svg` `nested-interactive` (`role="group"`), `/colophon` mobile overflow, and `now` link target size (`>=24x24px`). All 10 routes pass cleanly.

Done (2026-12-26, main merge): Preserved `main`'s keyboard-focusable `/colophon` contrast table region and `390px` `axe-core` audit in `scripts/verify-visual.mjs`; `14 routes x 4 viewports` now pass WCAG 2.2 AA (incl. `wcag21a`/`wcag22a`) at both `1440px` and `390px`.
