---
title: Language-specific (audit 2026-12-27)
priority: p2
section: tech-debt
topics:
    - audit-2026-12-27
---
Audit 2026-12-27 — Language-specific.

- `tsconfig.json` — extends only `astro/tsconfigs/strict` + `erasableSyntaxOnly`; missing `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `isolatedModules` (typescript-architect baseline; `isolatedModules` matters for the many `.astro`-adjacent `.ts` modules). — Add the flags; expect a bounded set of index-access fixes, mostly in scene code.
- `src/lib/scenes/bus-render.ts:373` — `item.obj.label!` non-null assertion, the only one in `src/`. — Narrow with `if (item.obj.label)` instead.
- `src/lib/console/commands.ts:146` — cast-based membership test (see Missing models/types #5); prefer a type predicate.
- Clean baseline worth keeping: no `any`, no `enum`/`namespace`/parameter properties (compatible with `erasableSyntaxOnly`), no `@ts-ignore`/`@ts-expect-error`, and `satisfies` already used at `src/lib/themes.ts:42` and `src/lib/console/commands.ts:203` — extend that pattern to the `PAIRING_CSS` and `CATEGORY_LABELS` maps.

Source: repo-audit-2026-12-27/ralvarez-dev.md

Resolution (2026-12-29): enabled `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, and `isolatedModules` in `tsconfig.json` (and excluded `storybook-static`), narrowed `item.obj.label` in `src/lib/scenes/bus-render.ts`, applied `satisfies` to `PAIRING_CSS` and `CATEGORY_LABELS`, and cleared all 103 resulting strict errors (`astro check`: 0 errors).
