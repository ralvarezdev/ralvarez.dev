---
title: 'Site: font budget'
priority: p2
section: ralvarez-dev
topics:
    - landing
    - frontend

---
`package.json` ships nine font families. Acceptance: only used families and weights are bundled; document the budget.

Source: [landing pages estate review](../../../../claude-design/docs/reviews/2026-11-21-landing-pages-estate-review.md).

Verified (est/rdev, 2026-11-21): premise corrected. The nine families are all used: six pairings in `src/lib/fonts.ts` cover them, and each pairing's CSS only declares weights the site uses. Only the default pairing (Inter + JetBrains Mono, ~89 KB woff2) loads on first paint; the rest load on pick. Budget documented in the README architecture notes.
