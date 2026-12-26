---
title: 'Site: fix VtitanScene pillar label overlap and FlowDiagram mid-word wrap'
priority: p1
section: ralvarez-dev
topics:
    - site
    - scenes
    - ui
---
In `VtitanScene` (`src/components/scenes/VtitanScene.astro`, `src/lib/scenes/vtitan.ts`), six perspective-projected pillar labels stack on top of each other near the horizon. In `src/components/FlowDiagram.astro:89`, `overflow-wrap: anywhere` splits `~/.config/opencode/skills` mid-word as `ski / lls` on desktop.

Acceptance:
- Cull or stagger distant pillar labels below a projected height threshold so none overlap in `VtitanScene`.
- Keep path labels in `FlowDiagram` breaking cleanly without mid-word splits across desktop and mobile.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).
