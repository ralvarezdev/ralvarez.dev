---
title: 'Motion: add shared-element View Transition morphs across routes and refine theme reveal'
priority: p1
section: ralvarez-dev
topics:
    - site
    - motion
    - transitions
---
Extend `src/styles/fx-transitions.css` and `src/lib/fx/theme.ts` with `view-transition-name` shared-element continuity so project titles, status chips, and cards morph seamlessly from `/` and `/projects` into `/projects/[slug]` while persistent chrome (`Masthead`, `Explorer`, `StatusBar`) stays anchored.

Acceptance:
- Named transitions work cleanly forward and back without duplicate `view-transition-name` collisions.
- Radial theme-switch origin tracks the active trigger cleanly across all 10 palettes.
- Cancels immediately under `prefers-reduced-motion: reduce` and `[data-fx-reduce]`.

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).
