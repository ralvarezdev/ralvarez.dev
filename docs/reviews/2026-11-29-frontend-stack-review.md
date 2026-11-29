---
status: done
project: ralvarez-dev
date: 2026-11-29
related:
  - backlog/pending/2trr3r-site-lint-and-format-with-biome.md
---

# Frontend stack review: the site

Scope: the Astro site against the frontend baseline from the 2026-11-29 cross-project stack survey. Astro 7 fits a
content site; the React app baseline (router, TanStack Query, forms) does not apply. Checked against the working tree.

## Findings

- **low** No linter or formatter: `package.json` has `astro check` and `vitest run` but no `@biomejs/biome`, and the
  `verify` task (`Taskfile.yml:64`) has no lint step. `src/` holds 67 `.ts` and 52 `.astro` files.
- **low** `tsconfig.json` extends `astro/tsconfigs/strict`, which leaves out `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`; `astro/tsconfigs/strictest` has both. Optional, folded into the Biome item.

## Corrections to the survey

- None.

## Follow-ups

- [2trr3r](../backlog/pending/2trr3r-site-lint-and-format-with-biome.md) — Site: lint and format with Biome (p3)
