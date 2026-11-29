---
title: 'Site: lint and format with Biome'
priority: p3
section: ralvarez-dev
topics:
    - frontend
---
The site has no linter or formatter: `package.json` has `astro check` (`check`) and `vitest run` (`test`) but no
`@biomejs/biome`, and the `verify` gate in `Taskfile.yml:64` runs type checks, tests and content checks only. The
other ralvarez sites and apps lint with Biome. `src/` holds 67 `.ts` and 52 `.astro` files.

Done when `@biomejs/biome` is a pinned dev dependency with a `biome.json` (Astro files included as far as Biome
supports them, the rest ignored with a reason), `pnpm lint` runs `biome check .`, a `lint` task is part of `verify`,
and `task verify` is green. Optional in the same change: extend `astro/tsconfigs/strictest` instead of `strict`
(`tsconfig.json`) to get `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, if the error count is small.
Close with the commit.

Origin: [frontend stack review](../../reviews/2026-11-29-frontend-stack-review.md).
