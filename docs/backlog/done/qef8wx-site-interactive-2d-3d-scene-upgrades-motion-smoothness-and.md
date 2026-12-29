---
title: 'Site: interactive 2D/3D scene upgrades, motion smoothness, and reordered Home narrative flow'
priority: p2
section: ralvarez-dev
topics:
    - site
    - scenes
    - motion
---
Findings from [2026-12-29 deep review](../../reviews/2026-12-29-deep-responsive-design-and-motion-review.md):

- Added `MonolithScene` (`src/lib/scenes/monolith.ts`, `src/components/hud/MonolithScene.astro` + story) in `LandingFooter` with static `BrandMark` SVG fallback, `WarehouseScene` (`src/lib/scenes/warehouse.ts`, `src/components/scenes/WarehouseScene.astro` + story) on `/projects/wro-fe-2027`, and `IdentityRibbon` (`src/components/landing/IdentityRibbon.astro` + story).
- Reordered `HomeView.astro` (`Hero` → `IdentityRibbon` → `SystemsShowcase` → `ArchitectureStage` → `BuildsShowcase` → `EngineeringDossier` → `LandingFooter`) and updated `WaypointRail.astro`.
- Upgraded interactive scenes: `BusScene` `Iso`/`Top`/`Side` camera presets via `orbit.ts` `goTo()` + live `Illustrative` telemetry bar; `LidarScene` click-to-place obstacle pillars (max 2) + clear button; `VtitanScene` simultaneous split camera + top-down FOV view; `ProjectDiagram` native `<dialog>` expand modal.
- Improved motion smoothness: cached `DOMRect` reads and rAF batching in `FxRuntime.astro`, theme-transition isolation (`global.css`), disabled Monochrome `fx-chroma` jitter (`fx.css`), single offscreen sprite-sheet atlas + ~30 fps idle throttle in `NameSignal`, and 3-step downsample bloom in `lidar-render.ts`.

Verified with `task verify`, `scripts/verify-visual.mjs`, `scripts/report-size.mjs` (`/` `121.9 KB` gzip total, `+2.8 KB` over `119.1 KB` baseline), and direct screenshot inspection of `MonolithScene`, `WarehouseScene`, `VtitanScene`, `BusScene`, and the 7-card bento grid.
