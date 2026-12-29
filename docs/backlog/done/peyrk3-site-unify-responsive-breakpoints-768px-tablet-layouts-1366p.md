---
title: 'Site: unify responsive breakpoints, 768px tablet layouts, 1366px waypoint collision, alignment, mobile polish, and grid orphans'
priority: p1
section: ralvarez-dev
topics:
    - site
    - responsive
    - layout
---
Findings from [2026-12-29 deep review](../../reviews/2026-12-29-deep-responsive-design-and-motion-review.md):

- Unified breakpoint ladder around `640px` / `960px` / `1280px` / `1480px` plus `@container` queries in `PlatformFlow`, `ColophonView`, and `BusScene`.
- Collapsed the `Explorer` drawer at `960px` (`min-width: 961px` in `fx-transitions.css`), fixing `768px` tablet layouts across `PlatformFlow`, `ColophonView` (vertical SVG + scroll hint), `ProjectGrid` (2-column grid), and `CaseStudy`.
- Raised `WaypointRail` breakpoint to `1480px` (removing `1366px` band overlap), added `--shell-landing: 1240px`, `scrollbar-gutter: stable`, and `scroll-margin-top` clearing the sticky masthead (`global.css`, `Panel.astro`, `HomeView.astro`).
- Refined mobile polish: horizontal fade masks on `Masthead`, `StatusBar`, `BuildsShowcase`, and `PlatformFlow` rails; `44px` coarse-pointer targets; `minmax(0, 1fr)` / `min-width: 0` grid blowout guards preventing `390px`/`320px` overflow; balanced 7-card (`BuildsShowcase`) and 7-group (`EngineeringDossier`) bento spans; equal `.rb-stats` widths (`RoboticsView`); `BusScene` framing so `MQTT` has bottom clearance; workspace masthead tools; solid `background: var(--bg)` on `.masthead` fixing both the mobile `ThemePicker` `position: fixed` clip and scrolled-text bleed-through.

Verified with `task verify`, `scripts/verify-visual.mjs`, and direct Playwright screenshot inspection across `1440`, `1366`, `768`, `390`, and `320px`.
