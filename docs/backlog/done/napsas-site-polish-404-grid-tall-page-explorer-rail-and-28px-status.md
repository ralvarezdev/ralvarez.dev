---
title: 'Site: polish 404 grid, tall-page Explorer rail, and 28px StatusBar'
priority: p2
section: ralvarez-dev
topics:
    - site
    - ui
    - polish
---
Three polish items from the `2026-12-26` visual audit:
1. `/404` wraps its 6 route buttons as 5+1 (`memorial` orphan); use a clean 3x2 or `auto-fit` grid.
2. On tall pages (`/about`, `/thesis`, `/projects/*`), extend the Explorer left-rail background/border full page height so it does not terminate abruptly at `100dvh` in full-page scroll/capture.
3. Restyle the compact `ThemePicker` trigger to reach the `28px` StatusBar height from `docs/designs/2026-10-07-claude-design.md` Q2 (confirm with owner before changing).

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Progress (2026-12-26): items 1 (`/404` 3x2 grid) and 2 (full-height desktop Explorer rail on tall pages) shipped. Remaining: item 3 (`28px` StatusBar height from `docs/designs/2026-10-07-claude-design.md` Q2), pending owner confirmation.

Done (2026-12-26): Verified via task content:lint, task check, task build, task links:check (480 links/18 pages), task confidential:check (48 files), and task tokens:audit (10 palettes pass AA).
