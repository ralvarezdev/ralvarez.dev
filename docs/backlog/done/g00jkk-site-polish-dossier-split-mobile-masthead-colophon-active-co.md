---
title: 'Site: polish dossier split, mobile masthead, colophon active controls, 404 grid, and waypoint rail'
priority: p2
section: ralvarez-dev
topics:
    - site
    - ux
    - responsive
---
Applies the five visual and responsive UX refinements from the 2026-12-26 deep review:

- `#dossier` (`src/components/landing/EngineeringDossier.astro`): link National robotics track to `/robotics`, balance left panel with verified `education` and `facts` entries from `src/lib/site.ts`, and add `align-items: start` on `.split`.
- Mobile `390px` `Masthead` + hero fold (`src/components/Masthead.astro`, `src/components/scenes/NameSignal.astro`): single-row horizontally scrollable `.mast-nav` on narrow screens and tighter `.sig--hero` padding so hero CTAs and motion controls fit cleanly above the fold.
- `/colophon` (`src/views/ColophonView.astro`): switch `.font-grid` to balanced `3x2` desktop layout, sync `aria-pressed` on active palette and font pairing buttons, and add mobile horizontal scroll cues.
- `/404` (`src/views/NotFoundView.astro`): switch 8-route grid from `3x3` orphan layout to symmetrical `4x2` (`2x4` on mobile).
- `WaypointRail` (`src/components/landing/WaypointRail.astro`): tune `IntersectionObserver` `rootMargin` and add passive bottom-of-page scroll check so `profile` activates immediately at the bottom.

Done (2026-12-26): Verified via `task verify` (12/12 green), `task verify:visual` (14 routes × 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA incl. `wcag21a`/`wcag22a` + scrolled Console check passed), and 14 Chromium verification screenshots.
