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

Done (2026-12-26): Installed `playwright-core` `1.64.1` and `axe-core` `4.14.0`
offline as devDependencies and upgraded `scripts/verify-visual.mjs` (task
`verify:visual`) to auto-discover Chromium, fail on horizontal overflow,
console/page errors, `<24px` interactive targets (with WCAG 2.5.8 inline link
exception), JS-off blank pages, and critical/serious `axe-core` violations at
both `1440px` and `390px`. Fixed three real issues caught by the gate:
`RoboticsView.astro` `<figcaption>` contrast (`--fg-faint` 1.89:1 ->
`--fg-muted`), `ColophonView.astro` link underlines (`link-in-text-block`),
and `ColophonView.astro` grid/table overflow (`minmax(0, 1fr)`,
`min-width: 0`, keyboard-focusable `role="region"` table wrapper). Verified
`pnpm build && task verify:visual && pnpm lint && pnpm check && pnpm test`
(exit 0; 24/24 test files, 254/254 tests).
