---
title: Plan the major dependency upgrades
priority: p3
section: ralvarez-dev
topics:
    - deps
    - major-upgrades
---
Revisión de majors el 2026-12-16 (informe `/tmp/opencode/sweep/major-review-2026-12-16.tsv` y copia durable `~/Dev/sweep-2026-12-16/major-review-2026-12-16.tsv`; ambos directorios se eliminaron). Formato: **actual → última del mismo major → última major**.

Hallazgos en este repo: **2 pares repo/paquete**, **2 paquetes únicos**.

**TypeScript/JS**
- `@types/node`: 22.20.8 → 22.20.8 → **26.6.12**
- `typescript`: 6.0.3 → 6.0.3 → **7.0.2**

**Notas de migración y orden sugerido**
- Alinear @types/node con Node real; no saltar a 26 si el runtime es 22/24.
- TypeScript 7: revisar tsconfig/opciones eliminadas y plugins (typescript-eslint) antes de subir; probar `tsc --noEmit` aislado.
- Solo TypeScript 7 + @types/node; alinear @types/node con el Node del sitio antes de saltar a 26.

Gate: aplicar majors en PRs pequeños por bloque (tooling/tests, runtime, CLI/API), sin mezclar cambios de runtime con tooling; `build`/`typecheck`/`test`/`lint` verdes en cada paso. No tocar tareas/snapshots generados.

Progress (2026-12-29): upgraded safe patch/minor tooling packages (`astro` 7.5.3, `@biomejs/biome` 2.6.12, `storybook` + addons 11.1.2, `@storybook-astro/framework` 2.2.0, `axe-core` 4.14.1) and resolved all 9 Dependabot advisories (`css-what` >=8.1.0, `domutils` >=4.1.0) via `overrides` in `pnpm-workspace.yaml` — `pnpm audit --audit-level moderate` now reports 0 vulnerabilities. Kept `playwright-core` 1.64.1 (matches cached Chromium 1260), `typescript` 6.0.3 (blocked on `@astrojs/check`), `@types/node` 22.20.8 (matches Node 22 pin in `mise.toml`), and `@fontsource/*` 5.x (deferred for a dedicated font-budget pass).
