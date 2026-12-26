---
title: 'Site: build /colophon page with live WCAG contrast table'
priority: p2
section: ralvarez-dev
topics:
    - site
    - pages
    - a11y
---
Build `/colophon` (`docs/designs/2026-10-07-claude-design.md` §9 #4) showing a build-generated WCAG contrast table across all 10 palettes (every value driven by CSS custom properties), active font pairings, route list, and motion settings.

Acceptance:
- Live contrast values match `scripts/audit-contrast.mjs`.
- Works with JS off and passes all 10 palettes in `task verify`.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Done (2026-12-26): Verified via task content:lint, task check, task build, task links:check (480 links/18 pages), task confidential:check (48 files), and task tokens:audit (10 palettes pass AA).
