---
title: 'ralvarez.dev: contrast threshold drift (x4 impls)'
priority: p0
section: tech-debt
topics:
    - audit-2026-12-27
---
Luminance/contrast is implemented 4 times with disagreeing thresholds (`0.03928` vs `0.04045`). Accessibility audits can pass/fail differently from runtime.

Fix: one shared WCAG contrast helper with a single threshold.