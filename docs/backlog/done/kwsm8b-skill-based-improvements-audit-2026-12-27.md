---
title: Skill-based improvements (audit 2026-12-27)
priority: p2
section: tech-debt
topics:
    - audit-2026-12-27
---
Audit 2026-12-27 — Skill-based improvements.

- code-design-refactor — `src/components/ProjectDiagram.astro` (951 lines): the pure geometry helpers (`hexPoints`, `hexInnerPoints`, `sparkFillPath`, `groupStages`, `mAnchor`, lines 20-53) have no Astro dependency and belong in `src/lib/project-diagrams.ts` (or a new `src/lib/diagram-geometry.ts`), leaving the component to render. Same treatment for the palette-scraping regex block in `src/views/ColophonView.astro:33-40`.
- code-design-refactor — `src/views/ColophonView.astro` (724 lines) and `src/components/PlatformFlow.astro` (827 lines) mix data extraction, rendering and interaction in one file; extract the data builders to lib modules so the views stay markup-thin (the pattern `src/lib/landing/stack-matrix.ts` already follows).
- design-patterns — three theme pickers (ThemePicker, FxControls, EngineeringDossier) each re-implement selection + sync; one `pickTheme` strategy module (Duplication #8) removes the duplication without adding a framework.
- typescript-architect — add the strict flags listed above; keep `erasableSyntaxOnly`; prefer `satisfies` over `as` for the remaining literal maps.
- logic-cleaner — `src/lib/console/commands.ts:142-157`: the `route`/`speed` handlers mix validation, clamping and formatting inline; small guard functions (`isRouteEffectName`, `clampSpeed` already exists in fx) would flatten them.
- react-architect — not applicable: no React components in the repo (Astro SFCs + Storybook `.stories.ts` only); no findings.
- fx kernel is a strength, not a finding: `src/lib/fx/` (loop/stage/palette/motion/projection, 1574 lines) already centralizes rAF lifecycle, palette reading, reduced-motion and projection — the scene modules correctly consume it; the violations above (hardcoded `#fff`, mirrored constants) are the only leaks.

Source: repo-audit-2026-12-27/ralvarez-dev.md

Resolution (2026-12-29): extracted `src/lib/diagram-geometry.ts` (+ `tests/diagram-geometry.test.ts`), `parseColophonPalettes()` in `src/lib/contrast.ts`, and `PlatformFlow` builders in `src/lib/landing/platform-flow.ts`; shared `pickTheme()` across `ThemePicker`, `FxControls`, and `ColophonView`; flattened `commands.ts` `route`/`speed` handlers via `isRouteEffect`/`clampSpeed`.
