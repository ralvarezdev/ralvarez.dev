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
