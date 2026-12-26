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

Done (2026-12-26): Renamed `.t-label` to `.type-label` across `type.css`, `fx.css`, `HexFigure.astro`, `SectionLabel.astro`, `BusScene.astro`, `LidarScene.astro`, and `WritingIndexView.astro` (0 remaining `t-label` hits in `src/` and built `/` + `/writing/`). Added bare `stylelint@^18.3.0` (`stylelint.config.mjs`: BEM + `is-*`/`has-*`/`sr-only`, `fx-*` keyframes, kebab custom properties, `selector-max-id: 0`), wired `lint:css` into `package.json` `lint`, and added `stylelint.config.mjs` to `biome.json` (scoped to avoid churning unrelated `astro.config.mjs`). Verified: `pnpm lint` (Biome 240 files 0 errors / 218 pre-existing warnings, Stylelint 0 errors), `pnpm check` (446 files 0 errors / 0 warnings), `pnpm test` (28 files / 269 tests passed), `pnpm build` (25 pages in 951ms), and `scripts/smoke.mjs` (33 passed, 0 failed).
