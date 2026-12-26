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

Audit (2026-12-26): exact `<24px` targets measured in Playwright Chromium across `1440px`, `768px`, `390px`, and `320px`:
- Every route (`StatusBar`): `<a>` `"now"` measures `23.1×24px` (missing `min-width: 24px` in `src/components/hud/StatusBar.astro:102`).
- `/projects`: `<a>` `ralvaskills` (`110.3×22px`), `vtitan` (`60.2×22px`), `klevor` (`60.2×22px`) in `src/components/ProjectGrid.astro:25`.
- `/about`: `<summary>` `leer en español` (`132.5×20.8px`), 3× `.fx-link` (`22px` tall on desktop; LinkedIn wraps at `390px` and all 3 wrap at `320px`).
- `/thesis`: `button` `3d` (`37.4×23px`), `button` `ascii` (`59.5×23px`), `input[type=range]` (`110×16px` desktop / `214.8×16px` mobile).
- `/writing`: 4× inline `<a>` (`projects`, `now`, `about`, `inquiries@ralvarez.dev`, all `20px` tall).

See [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).
