---
title: Duplication -> reusable functions (audit 2026-12-27)
priority: p2
section: tech-debt
topics:
    - audit-2026-12-27
---
Audit 2026-12-27 — Duplication -> reusable functions.

- `src/views/ColophonView.astro:16-30` — `luminance()`/`contrast()` duplicated in `scripts/audit-contrast.mjs:25-32`, plus inline copies at `scripts/build-hud.mjs:42` and `scripts/verify-hud.mjs:204`; the copies disagree on the WCAG threshold (`0.03928` vs `0.04045`). — One `src/lib/contrast.ts`; scripts import it via `node --experimental-strip-types` (pattern already used for tmux commands).
- `src/pages/projects/index.astro:8`, `src/pages/projects/[slug].astro:24,35`, `src/pages/index.astro:20`, `src/pages/now.astro:8`, `src/lib/scene-projects.ts:7`, `src/lab/lab.astro:42` — seven `as unknown as ProjectEntry[]` casts paper over `getPublicProjects()` returning `CollectionEntry` types that don't match the hand-written `ProjectEntry`. Root cause: `src/lib/projects.ts:39-55` re-declares the `src/content.config.ts` zod schema by hand (`status`/`category` as `string` instead of the enum unions at `src/content.config.ts:25-26`). — Define `ProjectEntry` as `CollectionEntry<"projects">` (or `z.infer` of the schema) and delete all seven casts.
- `src/pages/console.json.ts:24` and `src/components/scenes/TmuxSession.astro:52` — identical `bare = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")`. — Export once from `src/lib/projects.ts` (or `src/lib/nav.ts`).
- `src/lib/projects.ts:88` and `src/lib/writing.ts:24` — identical `isoDate` export. — Keep one, re-export from the other.
- `scripts/verify-console.mjs:12-14`, `scripts/verify-hud.mjs:16-17`, `scripts/verify-ascii-arch.mjs:46-47`, `scripts/verify-ascii-flow.mjs:105-106` — the `ok`/`bad`/`check`/`fail` verify harness is copy-pasted per script. — Extract `scripts/lib/harness.mjs`.
- `scripts/build-hud.mjs:227`, `scripts/check-confidential.mjs:32`, `scripts/check-links.mjs:23` — three `walk(dir)` implementations. — Extract `scripts/lib/walk.mjs`.
- `src/components/ThemePicker.astro:368-374` and `src/views/ColophonView.astro:626-632` — identical `PAIRING_CSS` dynamic-import maps for font pairing stylesheets. — One `loadPairingCss(id)` in `src/lib/fonts.ts`.
- `src/components/ThemePicker.astro` (script ~440+), `src/components/fx/FxControls.astro:88-91`, `src/components/landing/EngineeringDossier.astro:610-618` — the "click → rect origin → `setTheme(id, {x, y})` → sync `aria-pressed`/state" handler is written three times. — One `pickTheme(id, event)` helper in `src/lib/fx/theme.ts`.

Source: repo-audit-2026-12-27/ralvarez-dev.md

Resolution (2026-12-29): extracted `src/lib/contrast.ts`, derived `ProjectEntry` from `CollectionEntry<"projects">` (removing all 7 `as unknown as` casts), added `bareUrl` (`src/lib/projects.ts`), re-exported `isoDate` from `src/lib/writing.ts`, extracted `scripts/lib/harness.mjs` and `scripts/lib/walk.mjs`, added `loadPairingCss()` in `src/lib/fonts.ts`, and added `pickTheme()` in `src/lib/fx/theme.ts`.
