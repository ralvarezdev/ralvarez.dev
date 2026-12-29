---
title: Missing models/types (audit 2026-12-27)
priority: p2
section: tech-debt
topics:
    - audit-2026-12-27
---
Audit 2026-12-27 — Missing models/types.

- `src/lib/projects.ts:39-55` — `ProjectEntry.data` hand-duplicated from the zod schema; `status: string` and `category: string` lose the `"active"|"wip"|"archived"` / `"tooling"|"robotics"|"platform"|"app"` unions, forcing stringly-typed comparisons and the `as unknown as` casts above. — Derive from `CollectionEntry<"projects">["data"]`.
- `src/lib/scenes/tmux/index.ts:46` — `JSON.parse(raw) as SceneProps`: unvalidated parse of a DOM-embedded JSON blob into a typed model. — Add a small guard/validator before returning.
- `src/lib/console/console.ts:49` — `(await res.json()) as StaticContext`: unvalidated network boundary. — Runtime shape check before use.
- `src/lib/fx/palette.ts:33` — `{} as Palette`: empty-object cast instead of a real default palette; downstream `pal["token"]` reads then rely on `undefined` handling. — Return a populated fallback palette (or make the return type `Palette | null` and handle it).
- `src/lib/console/commands.ts:146` — `(ROUTE_EFFECT_NAMES as readonly string[]).includes(query)`: cast defeats the literal type to work around `.includes` narrowing. — Type the const `readonly string[]` at declaration, or reuse the existing `isRouteEffect` predicate pattern from `src/lib/fx/constants.ts`.
- `src/lib/landing/stack-matrix.ts:12` — `CATEGORY_LABELS: Record<string, string>` with `CATEGORY_ORDER` right above as a const tuple: keys untyped against the union. — `Record<(typeof CATEGORY_ORDER)[number], string>`.

Source: repo-audit-2026-12-27/ralvarez-dev.md

Resolution (2026-12-29): derived `ProjectEntry`/`ProjectData` from `CollectionEntry<"projects">`, added `isSceneProps` in `src/lib/scenes/tmux/index.ts` and `isStaticContext` in `src/lib/console/console.ts`, replaced `{} as Palette` with `FALLBACK_PALETTE` in `src/lib/fx/palette.ts`, replaced the `route` cast with `isRouteEffect`, and typed `CATEGORY_LABELS` with `satisfies Record<(typeof CATEGORY_ORDER)[number], string>`.
