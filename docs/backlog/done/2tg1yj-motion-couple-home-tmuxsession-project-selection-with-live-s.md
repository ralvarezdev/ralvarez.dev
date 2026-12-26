---
title: 'Motion: couple Home TmuxSession project selection with live schematic previews in HEX.CORE'
priority: p1
section: ralvarez-dev
topics:
    - site
    - motion
    - scenes
---
Make the Home page feel alive and cohesive: selecting or hovering `ralvaskills`, `vtitan`, or `klevor` in `// 2 PROJECTS` transitions `// 1 HEX.CORE` smoothly into a live ASCII/schematic preview for that project (registry flow, YOLO pillar tracker, RPLidar sweep), returning to the hexagonal core by default.

Acceptance:
- Zero external runtime dependencies; stays within the custom ASCII/canvas scene engine.
- Preserves JS-off static fallback and reduced-motion still frames.
- Keyboard (`j`/`k`) and pointer selection drive the same preview state.

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).
