---
title: 'Add Biome to the ralvarez.dev Astro site'
priority: p2
section: ralvarez-dev
topics:
    - lint
    - typescript
---
`ralvarez.dev` is an Astro site with 93 TS files; `astro check` type-checks it, but no linter runs.

Current setup:
- `package.json`: `dev: astro dev`, `build: astro build`, `check: astro check`; `typescript`; `pnpm-lock.yaml`.
- CI (`.github/workflows/ci.yml`) exists; no lint step.
- No `biome.json`, ESLint or oxlint configuration.

Proposed change:
1. Add `@biomejs/biome@2.6.9` and a `biome.json` covering `src/`, excluding `dist/` and `.astro/`.
2. Add scripts `lint: biome check .` and `lint:fix: biome check --write .`; keep `check` for Astro's type pass.
3. Add `pnpm lint` to CI before `astro check`.

Done when: `pnpm lint` and `pnpm check` pass in CI.
