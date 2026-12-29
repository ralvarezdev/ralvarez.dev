---
title: Feature identity on home and add its architecture diagram
priority: p2
section: ralvarez-dev
topics:
    - site
    - diagrams
---
Promote `identity` into the home **Selected systems** showcase (`SystemsShowcase`) and add its dedicated architecture diagram and blueprint glyph.

Work:
- Update `Featured on home` in `docs/designs/2026-09-30-profile.md`, `featuredProjects` in `src/lib/site.ts`, and `FLAGSHIP_SLUGS` in `src/lib/landing/stack-matrix.ts` (prevents duplication in `BuildsShowcase`).
- Add `identity` as item `04` (`flip: true, wide: true`) in `SystemsShowcase.astro` with `.showcase--flip.showcase--wide` (`8fr 4fr`).
- Add `PROJECT_DIAGRAMS.identity`, `diagrams.identity`, `GLYPH_SLUGS`, `ProjectGlyph.astro`, Storybook stories, and `tests/project-diagrams.test.ts` assertions.

Closed (2026-12-29): verified with biome, stylelint, astro check, fonts/content/mockup checks, vitest (28/28 files, 269/269 tests), astro build, storybook build (225 pages), links, confidentiality, contrast, and console checks. Committed as `f3a083c`, pushed to `origin/main`, and deployed live to `https://ralvarez.dev` (Worker version `f7b8f15e-44ed-428b-b181-15148305a8dc`). Live checks confirmed `/`, `/projects`, and `/projects/identity` serve the new diagram and glyph.
