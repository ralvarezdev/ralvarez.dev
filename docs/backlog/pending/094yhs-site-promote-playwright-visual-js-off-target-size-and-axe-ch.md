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
