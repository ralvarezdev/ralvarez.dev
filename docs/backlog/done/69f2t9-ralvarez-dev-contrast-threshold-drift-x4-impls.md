---
title: 'ralvarez.dev: contrast threshold drift (x4 impls)'
priority: p0
section: tech-debt
topics:
    - audit-2026-12-27
---
Luminance/contrast is implemented 4 times with disagreeing thresholds (`0.03928` vs `0.04045`). Accessibility audits can pass/fail differently from runtime.

Fix: one shared WCAG contrast helper with a single threshold.

Resolution (2026-12-29): unified all 4 luminance/contrast implementations into `src/lib/contrast.ts` with `SRGB_THRESHOLD = 0.04045` (IEC 61966-2-1 / WCAG 2.1), wired `ColophonView.astro`, `scripts/audit-contrast.mjs`, `scripts/build-hud.mjs`, and `scripts/verify-hud.mjs` to it, and covered it with `tests/contrast.test.ts`.
