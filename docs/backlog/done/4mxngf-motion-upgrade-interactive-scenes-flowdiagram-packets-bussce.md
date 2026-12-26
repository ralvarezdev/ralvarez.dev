---
title: 'Motion: upgrade interactive scenes (FlowDiagram packets, BusScene path tracing, NameSignal physics)'
priority: p2
section: ralvarez-dev
topics:
    - site
    - motion
    - scenes
---
Deepen interactivity across existing visual signatures:
1. Animate subtle data packets along `FlowDiagram` connectors on hover/focus.
2. In `BusScene`, hovering or focusing an adapter highlights the full end-to-end signal route (`OPC UA -> Port -> Adapter -> Domain -> NATS -> Outbound -> MCP/REST/gRPC`) with a packet burst.
3. Tune `NameSignal` cursor-field response and evaluate an optional `VtitanScene` WRO arena/camera-cone mode.

Acceptance:
- All scene loops stop when off-screen and render deterministic still frames under reduced motion and `?freeze`.
- Maintains illustrative captions and WCAG contrast across all 10 palettes.

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).

Progress (2026-12-26): items 1 (`FlowDiagram` hover lock-on and packet beads) and 2 (`BusScene` end-to-end upstream/downstream route highlighting and packet bursts, tested in `tests/scenes/bus-geometry.test.ts`) shipped. Remaining: item 3 (`NameSignal` cursor-field tuning and optional `VtitanScene` WRO arena/camera-cone evaluation).

Progress (2026-12-26, feat/landing-showcase): tuned `NameSignal` cursor-field radius and added click shockwave ripple `pulse(x, y)` (tested in `tests/scenes/signal-pulse.test.ts`). Remaining: optional `VtitanScene` WRO arena/camera-cone evaluation.

Closed (2026-12-26, feat/landing-showcase): added toggleable top-down `Arena + FOV` corridor mode (camera FOV cone, target lock rings, steering deflection vector) in `VtitanScene.astro` and `src/lib/scenes/vtitan.ts`. All items complete and verified via `task verify` and `task verify:visual`.
