---
title: 'Motion: consolidate FX runtime, scale boot pause, and tune first-visit pacing'
priority: p1
section: ralvarez-dev
topics:
    - site
    - motion
    - fx
---
`src/lib/fx/boot.ts:58` leaves the final `await wait(1200)` unscaled by `motion.speed()`, making `0.25x` take `1201ms` and default `1x` take `2894ms` (`2x`: `4880ms`, `3x`: `6793ms`). In addition, `bootLines` in `FxRuntime.astro` reads `Object.values(routes)` (can echo unlisted `/writing`), and `[data-fx-reveal]` is unused on `/about`, `/now`, and `/projects/[slug]`.

Acceptance:
- Scale all boot waits by `--fx-speed`.
- Tighten default first-visit boot duration to ~`1.0-1.4s` (or confirm owner preference).
- Filter `bootLines` to active nav routes only.
- Audit and unify `[data-fx-reveal]` usage across `src/lib/fx` and components.

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).
