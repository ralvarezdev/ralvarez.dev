---
title: 'Add Stylelint BEM naming and finish FlowDiagram specular polish'
priority: p2
section: ralvarez-dev
topics:
    - site
    - css
    - motion
    - tooling
related:
    - ralvarez-dev#4mxngf
    - ralvarez-dev#x3m7kp
---
From the 2026-12-26 cross-site upgrade audit (keep Astro zero-JS-first; do not add `motion/react`):

- Rename the 1 non-BEM class (`t-label`) to BEM and add bare Stylelint alongside Biome (`fx-*` keyframes already namespaced, `custom-property-pattern`, `selector-max-id: 0`).
- Pair with `4mxngf` to add reduced-motion/forced-colors-gated SVG `<animateMotion>` packet pulses in `FlowDiagram.astro` and fine-pointer `mask-composite: exclude` specular borders on `ProjectGrid.astro` cards.

Done when `pnpm lint` (Biome + Stylelint), `astro check`, `build`, and browser axe/visual checks pass.

Progress (2026-12-26, feat/landing-showcase): reduced-motion/forced-colors-gated SVG `<animateMotion>` Bezier packet pulses shipped in `FlowDiagram.astro` (0 KB JS) across all case studies (including 7 newly populated project diagrams), and fine-pointer `mask-composite: exclude` specular borders shipped on `ProjectGrid.astro` cards. Remaining: rename `t-label` to BEM and add Stylelint alongside Biome.
