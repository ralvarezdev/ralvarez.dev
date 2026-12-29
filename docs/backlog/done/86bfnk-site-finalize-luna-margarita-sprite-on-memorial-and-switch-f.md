---
title: 'Site: finalize Luna Margarita sprite on /memorial and switch favicon to hexagon mark'
priority: p2
section: ralvarez-dev
topics:
    - site
    - brand
    - memorial
---
Two owner-review brand/memorial items from `docs/designs/2026-10-07-claude-design.md`:
1. Q5: owner reviews the `lunaMark` sketch (`44x28`) in `src/lib/memoriam-art.ts` before wiring it beside Luna Margarita on `/memorial`.
2. Q16: switch `public/favicon.svg` to the `HexMark` hexagon and regenerate `favicon.ico`, `apple-touch-icon.png`, and `og.png` via `task assets:build`.

Acceptance:
- Owner approves sprite and favicon before editing assets.
- `task assets:build` and `task verify` pass.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Progress (2026-12-26, feat/landing-showcase): item 2 (Q16) shipped — `public/favicon.svg` switched to the flat-top hexagon mark and `favicon.ico`, `apple-touch-icon.png`, `og.png`, plus 11 per-project `public/og/*.png` cards regenerated via `scripts/build-assets.mjs`. Remaining: item 1 (Q5 owner review of the `lunaMark` sketch on `/memorial`).

Progress (2026-12-29): item 2 superseded — `BrandMark.astro`, `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og.png`, and 12 `public/og/*.png` cards now use Monolith RA (`balanced 3u`) on Monochrome (`#020204`, `#ffffff`, `#7dcfff`) with IBM Plex. Remaining: item 1 (Q5).

Resolution (2026-12-29): item 1 (Q5) complete — replaced the 44×28 sketch with a refined 46×46 pixel mark for Luna Margarita (sitting white dog beneath a crescent moon and stars) in `src/lib/memoriam-art.ts`, updated `docs/designs/2026-09-30-profile.md`, and wired it beside her entry in `src/views/MemorialView.astro` matching Javier Pérez's `120px` mark.
