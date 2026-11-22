---
title: 'Site: skip link and 24 px targets'
priority: p2
section: ralvarez-dev
topics:
    - landing
    - frontend

---
No skip link; 15 controls under 24 px at 1440 px. Acceptance: skip link on every page; every control at least 24 px.

Source: [landing pages estate review](../../../../claude-design/docs/reviews/2026-11-21-landing-pages-estate-review.md).

Progress (est/rdev, 2026-11-21): skip link added to `Base.astro` (hidden until focused) and `id="main"` on every page's main region (about, now, index, thesis, memorial, 404; IdeLayout and WritingLayout already had it). Home at 1440 and 390: 0 controls under 24 px (was 15). Still open on other routes: fx-link on /about, nav on /projects and /writing, the 3d/ascii buttons and range input on /thesis. Bare play/* demo pages have no skip link by design (embedded, noindex).
