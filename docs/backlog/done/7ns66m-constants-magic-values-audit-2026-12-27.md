---
title: Constants & magic values (audit 2026-12-27)
priority: p2
section: tech-debt
topics:
    - audit-2026-12-27
---
Audit 2026-12-27 — Constants & magic values.

- `src/lib/console/commands.ts:17-20` — `ROUTE_EFFECT_NAMES`, `SPEED_MIN = 0.25`, `SPEED_MAX = 3` re-declare `ROUTE_EFFECTS`/`SPEED_MIN`/`SPEED_MAX` from `src/lib/fx/constants.ts:53-54`; the comment at :16 admits "mirrors". Two sources drift silently. — Import from `../fx/constants` (pure data, safe for the no-DOM rule and `node --experimental-strip-types`).
- `src/components/fx/FxControls.astro:81` — `root.getAttribute('data-theme') ?? 'tokyo-night'` hardcodes the default theme; `DEFAULT_THEME` exists at `src/lib/themes.ts:42`. — Import and use `DEFAULT_THEME`.
- `src/pages/sitemap.xml.ts:12` and `src/layouts/Base.astro:45` — literal `"https://ralvarez.dev"` as site fallback; `SITE_ORIGIN` exists at `src/lib/meta.ts:8`. — Use `SITE_ORIGIN` (or `Astro.site`) in both.
- `src/lib/scenes/signal/build.ts:145,148`, `src/lib/scenes/signal/render.ts:22`, `src/lib/scenes/signal/glyphs.ts:80` — hardcoded `"#fff"` fill/stroke/defaults bypass the palette system (`src/lib/fx/palette.ts` forbids hardcoded hex in scenes). — Derive from `readPalette()` tokens, or a named `SWEEP_COLOR` constant if white is genuinely theme-independent.
- `src/components/ProjectDiagram.astro:20-53` — unnamed geometry magic numbers: cut `20`/`18`, `pad = 5`, `bottom = y + h - 26`, `mAnchor` bases `120`, `48`, span `144`. — Hoist to named constants (`HEX_CUT`, `HEX_INNER_PAD`, `SPARK_BASELINE`, `M_ANCHOR_*`) at module top.
- `src/components/landing/WaypointRail.astro:6-13` — local `chapters` array hardcodes section ids (`hero`, `systems`, `builds`, `architecture`, `dossier`, `profile`) and labels; ids must match HomeView section anchors with no shared source. — Export the chapter list from a lib module (e.g. `src/lib/site.ts`) consumed by both the rail and HomeView.
- `src/lib/scenes/lidar-render.ts:243` — inline loop bound `14` in a render loop. — Named constant next to the other scene constants.

Source: repo-audit-2026-12-27/ralvarez-dev.md

Resolution (2026-12-29): imported `ROUTE_EFFECTS`/`SPEED_MIN`/`SPEED_MAX`/`clampSpeed`/`isRouteEffect` in `src/lib/console/commands.ts`, used `DEFAULT_THEME` in `FxControls.astro`, used `SITE_ORIGIN` in `sitemap.xml.ts` and `Base.astro`, named `RASTER_MASK_COLOR` in `src/lib/scenes/signal/`, hoisted geometry constants to `src/lib/diagram-geometry.ts`, exported `LANDING_CHAPTERS` from `src/lib/site.ts`, and named `PUCK_SEGMENTS` in `src/lib/scenes/lidar-render.ts`.
