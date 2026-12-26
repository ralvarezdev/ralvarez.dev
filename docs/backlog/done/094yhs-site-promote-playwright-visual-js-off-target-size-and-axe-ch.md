---
title: 'Site: promote Playwright visual, JS-off, target-size and axe checks into automated gate'
priority: p2
section: ralvarez-dev
topics:
    - site
    - testing
    - a11y
---
Promote the 2026-12-26 Playwright audit (multi-viewport horizontal overflow, `<24px` target-size inventory, JS-off readability, reduced-motion cancel, zero console/page errors, plus `axe-core`) into a repeatable local/CI verification task. Advances `hcs2mx`.

Acceptance:
- Single task command audits built `dist/` across `1440px`, `768px`, `390px`, and `320px`.
- Fails on overflow, JS-off blank main panes, console errors, `<24px` targets, or critical/serious axe violations.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Progress (2026-12-26): Added scripts/verify-visual.mjs and Taskfile task verify:visual covering 6 routes x 1440/768/390/320px overflow, console/page errors, JS-off readability, reduced motion, and optional axe-core. Pending installing playwright-core and axe-core as devDependencies (not installed in this repo yet).

Closed (2026-12-26, feat/landing-showcase): upgraded `scripts/verify-visual.mjs` to Node 22 native WebSocket CDP + `axe-core@4.14.1` (removing the missing `playwright-core` dependency). `task verify:visual` passed `10 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA`.

Done (2026-12-26, main merge): Merged with `main`'s `package.json`/`pnpm-lock.yaml` (`axe-core`/`playwright-core`) and expanded `scripts/verify-visual.mjs` to `14 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA` at both `1440px` and `390px` (incl. `wcag21a`/`wcag22a` and scrolled Console dialog check).
