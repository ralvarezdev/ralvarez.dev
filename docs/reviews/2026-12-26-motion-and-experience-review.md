---
status: done
project: ralvarez-dev
date: 2026-12-26
related:
  - backlog/done/g6q1jv-review-the-site-for-adopting-a-motion-library-motion-gsap-or.md
  - backlog/done/bb5g9w-motion-build-storybook-motion-spikes-css-waapi-vs-motion-vs.md
  - backlog/done/byyx2n-motion-consolidate-fx-runtime-scale-boot-pause-and-tune-firs.md
  - backlog/done/krbrg8-motion-add-shared-element-view-transition-morphs-across-rout.md
  - backlog/done/2tg1yj-motion-couple-home-tmuxsession-project-selection-with-live-s.md
  - backlog/done/bgqp4m-motion-add-tactile-hud-micro-interactions-and-progressive-sc.md
  - backlog/pending/4mxngf-motion-upgrade-interactive-scenes-flowdiagram-packets-bussce.md
---

# Motion and experience review, 2026-12-26

**Verdict:** stay on **Astro 7** and keep the **two-tier motion architecture** (custom Canvas 2D scenes + native CSS/WAAPI DOM motion). Do not migrate the site to React. Consolidate the existing FX spine first, spike vanilla `motion` vs native CSS/WAAPI vs GSAP in Storybook with real gzip numbers, and invest in signature cross-route and scene-coupled choreography rather than swapping libraries for their own sake.

**Reviewed:** `src/lib/fx/*`, `src/lib/scenes/*`, `src/styles/fx.css`, `src/styles/fx-transitions.css`, `src/components/fx/*`, `src/components/scenes/*`, and Playwright captures across boot speed multipliers (`0.25×`–`3×`), mid-flight `wipe`/`tear` cross-document View Transitions, `?freeze` scene progression (`t=0` → `t=3`), `[data-fx-reveal]` runtime counts, and reduced motion.

## Measured motion audit

### Boot overlay timing (`src/lib/fx/boot.ts`)

Measured from `domcontentloaded` until `.fxb` detached from the DOM:

| `--fx-speed` | Duration | Observation |
|---|---:|---|
| `0.25×` | `1201 ms` | Line 3 typing at `350 ms`; lingering pause dominates total time |
| `1.0×` (default) | `2894 ms` | Line 2 typing at `450 ms`; blocks first-ever visit nearly 3 s |
| `2.0×` | `4880 ms` | Linearly scales typing only |
| `3.0×` | `6793 ms` | Line 1 finished at `450 ms` |
| Reduced motion | `0 ms` (cancelled) | `.fxb` absent; Home renders completed state immediately |

Root cause: `src/lib/fx/boot.ts:58` uses an unscaled `await wait(1200)` pause after typing completes instead of `scaled(1200)`. In addition, `FxRuntime.astro:16` feeds `Object.values(routes)` into the boot lines, which can echo unlisted routes such as `/writing`.

### Cross-document View Transitions (`src/styles/fx-transitions.css`)

- `wipe` (`/` → `/about/`, `fx-speed=3`): clean glowing vertical scan line sweeping left→right across the Explorer (`midDir: "fwd"`).
- `tear` (`/about/` → `/`, `fx-speed=3`): clean glowing horizontal scan line sweeping top→bottom across the headline.
- Both cancel cleanly under reduced motion (`prefers-reduced-motion: reduce` and `[data-fx-reduce]`).

### Scene progression & `[data-fx-reveal]`

- `LidarScene` (`t=0` → `t=3`): sweep angle and lit wall/pillar segments progress cleanly.
- `BusScene` (`t=0` → `t=3`): camera orbit advances (`yaw 17° → 23°`) and packets travel along edges and the NATS bus.
- `NameSignal` (`/play/name/?freeze=2.0`): renders `4,546` particles and live Maracaibo clock.
- `TmuxSession`: `?freeze=2.5` does **not** freeze the typewriter (`$ who` captured mid-type on desktop and tablet). Tracked with JS-off fallback in `6vtqzr`.
- `[data-fx-reveal]`: `0` nodes found on `/about`, `/now`, and `/projects/ralvaskills`. Only `ProjectGrid.astro:21` and the console's `play reveal` attach it (`Frame.astro` and `SectionLabel.astro` default `reveal` off).

## Motion library assessment (`g6q1jv`)

Premise correction: `g6q1jv` previously referenced Three.js and `@ralvarez-ts/ui-landing`. Neither is installed in `package.json`; the site ships zero client runtime dependencies (`2.3–14.2 KB` gzipped JS per route).

| Option | Fit for ralvarez.dev | Cost / Constraint | Recommendation |
|---|---|---|---|
| **CSS/WAAPI-first (existing `src/lib/fx`)** | Best fit for View Transitions, `@starting-style`, `animation-timeline: view()`, hover lock-ons | `0 KB` new dependency; zero-JS-off parity automatic | **Default baseline** |
| **Vanilla `motion` (no React)** | Good candidate for springs, staggered `inView`, scroll choreography inside Astro `<script>` | MIT; adds bundle weight (must measure in spike) | **Primary spike candidate** |
| **GSAP** | Only justified for timeline-heavy scroll storytelling, Flip, or SplitText | Free commercial (non-OSI); heavier API/cleanup discipline | **Spike only if timeline need proves real** |
| **anime.js v5** | Capable vanilla SVG/stagger engine | MIT; freshly rewritten v5 | **Secondary backup only** |
| **React + `motion/react` migration** | Violates zero-JS portfolio posture; duplicates Astro + Storybook Astro investment | Large critical-path runtime cost | **Reject** (single lazy island only if a spike justifies it) |

## Signature motion blueprint (how to make the site unforgettable)

1. **Unified motion spine & punchy boot** ([byyx2n](../backlog/done/byyx2n-motion-consolidate-fx-runtime-scale-boot-pause-and-tune-firs.md)) — scale every wait by `--fx-speed`, tighten default boot from `2.89 s` to `~1.0–1.4 s`, filter `bootLines` to active nav routes, and standardize reveal ownership in `src/lib/fx`.
2. **Cross-route shared-element morphs** ([krbrg8](../backlog/done/krbrg8-motion-add-shared-element-view-transition-morphs-across-rout.md)) — assign `view-transition-name` continuity to project titles, status chips, and cards from `/` and `/projects` into `/projects/[slug]`, while `Masthead`, `Explorer`, and `StatusBar` stay anchored. Refine radial palette-switch origin across all 10 themes.
3. **Coupled Home `TmuxSession` ↔ `HEX.CORE` previews** ([2tg1yj](../backlog/done/2tg1yj-motion-couple-home-tmuxsession-project-selection-with-live-s.md)) — selecting or hovering `ralvaskills`, `vtitan`, or `klevor` in `// 2 PROJECTS` morphs `// 1 HEX.CORE` into a live ASCII/schematic preview (registry flow, YOLO pillars, RPLidar sweep), returning to the hex core at rest.
4. **Tactile HUD micro-interactions & scroll-driven depth** ([bgqp4m](../backlog/done/bgqp4m-motion-add-tactile-hud-micro-interactions-and-progressive-sc.md)) — pointer-reactive corner-bracket lock-on, `@starting-style` entrance choreography for `ThemePicker`, `Console`, and mobile `Explorer`, plus progressive CSS `animation-timeline: view()` reveals on case studies and `/about`.
5. **Interactive scene upgrades** ([4mxngf](../backlog/pending/4mxngf-motion-upgrade-interactive-scenes-flowdiagram-packets-bussce.md)) — packet flow along `FlowDiagram` connectors on hover/focus, full end-to-end signal-path tracing on `BusScene` hover/focus, tuned `NameSignal` cursor physics, and optional `VtitanScene` WRO arena/camera-cone mode.

## Findings

- **high** Unscaled `1200 ms` boot pause makes `0.25×` take `1201 ms` and default `1×` take `2894 ms`; `bootLines` uses unfiltered `Object.values(routes)` — [byyx2n](../backlog/done/byyx2n-motion-consolidate-fx-runtime-scale-boot-pause-and-tune-firs.md)
- **high** No measured comparison yet between native CSS/WAAPI, vanilla `motion`, and GSAP on a real page flow — [bb5g9w](../backlog/done/bb5g9w-motion-build-storybook-motion-spikes-css-waapi-vs-motion-vs.md), [g6q1jv](../backlog/done/g6q1jv-review-the-site-for-adopting-a-motion-library-motion-gsap-or.md)
- **medium** `[data-fx-reveal]` is unused across `/about`, `/now`, and `/projects/[slug]`; route transitions do not yet morph project elements across pages — [byyx2n](../backlog/done/byyx2n-motion-consolidate-fx-runtime-scale-boot-pause-and-tune-firs.md), [krbrg8](../backlog/done/krbrg8-motion-add-shared-element-view-transition-morphs-across-rout.md)
- **medium** Home's three panes feel independent rather than coupled into one interactive console — [2tg1yj](../backlog/done/2tg1yj-motion-couple-home-tmuxsession-project-selection-with-live-s.md)

## Follow-ups

- [bb5g9w](../backlog/done/bb5g9w-motion-build-storybook-motion-spikes-css-waapi-vs-motion-vs.md) — Storybook motion spikes & `Compare/*` stories (p1)
- [byyx2n](../backlog/done/byyx2n-motion-consolidate-fx-runtime-scale-boot-pause-and-tune-firs.md) — Consolidate FX runtime, scale boot pause, tune pacing (p1)
- [krbrg8](../backlog/done/krbrg8-motion-add-shared-element-view-transition-morphs-across-rout.md) — Shared-element View Transition morphs (p1)
- [2tg1yj](../backlog/done/2tg1yj-motion-couple-home-tmuxsession-project-selection-with-live-s.md) — Couple Home `TmuxSession` with live `HEX.CORE` previews (p1)
- [bgqp4m](../backlog/done/bgqp4m-motion-add-tactile-hud-micro-interactions-and-progressive-sc.md) — Tactile HUD micro-interactions & scroll-driven depth (p2)
- [4mxngf](../backlog/pending/4mxngf-motion-upgrade-interactive-scenes-flowdiagram-packets-bussce.md) — Upgrade `FlowDiagram`, `BusScene`, and `NameSignal` scenes (p2)
- [g6q1jv](../backlog/done/g6q1jv-review-the-site-for-adopting-a-motion-library-motion-gsap-or.md) — Motion library adoption decision (p3, updated with 2026-12-26 findings)
