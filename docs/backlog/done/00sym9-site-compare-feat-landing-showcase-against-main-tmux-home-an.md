---
title: 'Site: compare feat/landing-showcase against main tmux home and decide landing route'
priority: p1
section: ralvarez-dev
topics:
    - site
    - landing
    - ux
---
A full-bleed interactive landing site prototype lives on branch `feat/landing-showcase` in worktree `../ralvarez.dev-landing` (leaving `main`'s tmux home untouched for side-by-side comparison).

Compare locally:
- Classic tmux home (`main`): `pnpm preview --port 4321` in `ralvarez.dev`
- Interactive landing (`feat/landing-showcase`): `pnpm preview --port 4322` in `ralvarez.dev-landing`

Measured baseline on `feat/landing-showcase`:
- `task verify` green across all 12 checks (including `Landing/*` Storybook coverage and `tests/scenes/signal-pulse.test.ts`).
- `/` ships `27.6 KB` gzipped JS (`145.5 KB` total incl. `86.7 KB` shared fonts) with zero external client dependencies.
- Playwright audit across 8 viewports/modes: `0` `<24px` targets, `0` overflows, `0` console/page/network errors.

Decision needed from owner:
1. Merge `feat/landing-showcase` to make the landing showcase `/` and keep the tmux workspace on `/play/tmux` (or `/workspace`).
2. Refine specific sections/copy/motion before merging.
3. Keep the tmux workspace on `/` and drop or relocate the landing showcase.

Progress (2026-12-26): Owner prefers the interactive landing showcase and wants to expand it with personal apps, live sites, the full verified tech stack, and deeper tactile motion craft. Rebased `feat/landing-showcase` onto `main` (`a02cbfb`) and shipped `6jema0` (interactive 7-group Tech-to-Work stack matrix + filterable 7-build showcase with scoped local View Transitions) and `1ahsq2` (coupled `ArchitectureStage` chips ↔ `BusScene`, fine-pointer specular rims, `:active` press detents, magnetic CTAs, smooth ES bio `<details>`, transform-only `.fx-scroll-in`, and View Transition `AbortError` fix). Updated baseline: `/` ships `29.5 KB` gzipped JS (`151.7 KB` total incl. `86.7 KB` shared fonts), `26` Vitest files / `261` tests, `202` Storybook stories / `60` titles, `904/904` links, `59` confidential files, `10/10` AA palettes, and headless Chromium CDP audit (`1440×900` & `390×844`, JS-on & JS-off) = `0` errors, `0` overflows, `0` `<24px` targets. Ready for owner's merge or final refinement call.

Progress (2026-12-26, animated flows): Added interactive 4-lane SVG cubic Bezier `PlatformFlow` topology inside `#builds` (13 verified nodes, 20 edges, 5 scenarios, hover/focus/pin/`Escape`, WCAG 2.2.2 Pause/Resume, static JS-off fallback), upgraded `FlowDiagram.astro` (0 KB JS) to curved SVG Bezier fan-outs with negative-phase `<animateMotion>` packets, and added 7 verified `"Illustrative flow:"` diagrams in `src/lib/diagrams.ts` (`ralvafi`, `ralvagym`, `ralvapass`, `ralvasend`, `ralvadocket`, `ralvabacklog`, `wro-fe-2027`). Updated verified baseline: `/` ships `29.5 KB` gzipped external JS via `report-size.mjs` (`30.43 KB` including `0.93 KB` inlined `PlatformFlow` module script; `159.3 KB` total incl. `86.7 KB` shared fonts), `27` Vitest files / `265` tests, `203` Storybook stories / `61` titles, `25` pages, `905/905` links, `59` confidential files, `10/10` AA palettes, and headless Chromium CDP (`1440×900` & `390×844`, JS-on & JS-off + `/projects/ralvafi/` & `/projects/wro-fe-2027/`) = `0` errors, `0` overflows, `0` `<24px` targets.

Progress (2026-12-26, bespoke project diagrams): Added `ProjectDiagram.astro` (`0 KB` JS) + `src/lib/project-diagrams.ts` + `tests/project-diagrams.test.ts` with 9 domain-shaped `860×360` animated SVG schematics (`ralvaskills`, `ralvafi`, `ralvagym`, `ralvapass`, `ralvasend`, `ralvadocket`, `ralvabacklog`, `wro-fe-2027`, `vtitan`), upgraded `#systems` `ralvaskills`, wrapped `ProjectView.astro` figures in `<Fragment slot="figure">` so `vtitan` keeps both `VtitanScene` and its bespoke diagram, and added `ProjectGlyph.astro` (`0 KB` JS) decorative `320×68` animated blueprint thumbnails on all 7 `#builds` cards. Updated verified baseline: `0.0 KB` added JS (`/` external JS `29.5 KB` gz via `report-size.mjs`, `30.43 KB` incl. inline `PlatformFlow`, `162.3 KB` total incl. `86.7 KB` shared fonts; bespoke case studies `3.1 KB` JS gz, `vtitan` `4.5 KB`), `28` Vitest files / `269` tests, `219` Storybook stories / `63` titles, `25` pages, `916/916` links, `60` confidential files, `10/10` AA palettes, and `13/13` Chromium CDP routes (`0` errors, `0` overflows, `0` `<24px` targets, screenshots visually inspected).

Progress (2026-12-26, full-site polish & axe gate): Overhauled `/robotics` (4 bespoke zero-JS animated schematics + timeline rail), `/colophon` (site build/runtime SVG pipeline, 10-palette swatches + live `Preview`, 6 font pairing cards, motion/speed inspector), `/now` (grouped domain panels), `/projects` (all 11 glyphs + scoped local-VT category filters + fine-pointer `mask-composite: exclude` specular borders), added opt-in interactive node inspection + Pause on `ProjectDiagram` (`0 KB` on `/`), added `VtitanScene` `Arena + FOV` toggle (`4mxngf`), switched `public/favicon.svg` to the flat-top hexagon mark + generated 11 `1200×630` `public/og/*.png` cards, and upgraded `scripts/verify-visual.mjs` to native CDP + real `axe-core@4.14.1` WCAG 2.2 AA (`hcs2mx`, `094yhs`). Updated verified baseline: `/` `30.1 KB` external JS (`163.5 KB` total incl. `86.7 KB` shared fonts), `/robotics` `3.1 KB`, `/now` `3.1 KB`, `/projects` `3.5 KB`, `/colophon` `3.9 KB`, `vtitan` `5.1 KB`, bespoke case studies `3.1 KB`, `28` Vitest files / `269` tests, `223` Storybook stories / `63` titles, `25` pages, `983/983` links, `66` confidential files, `10/10` AA palettes, and `task verify:visual` passed `10 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA`.

Progress (2026-12-26, deep review fixes & polish): Closed `sa4ket`, `g00jkk`, and `tx2m7x`, resolving all deep-review visual, a11y, and UX polish findings on `feat/landing-showcase` (scrolled Console `position: fixed`, WCAG 2.5.3 SVG/`.mast-cmd` labels, `/play/tmux` Pane 2 overflow + `.term` focusability, `Explorer` missing routes, summary backticks, `#dossier` split + `/robotics` link, mobile single-row masthead + hero spacing, `/colophon` `3×2` font grid + live `aria-pressed` sync, `/404` `4×2` grid, `WaypointRail` bottom activation, landing masthead `ThemePicker`, case-study Prev/Next pager, and `/projects` `?category=` URL sync). Updated verified baseline: `/` `30.1 KB` external JS (`164.8 KB` total incl. `86.7 KB` shared fonts), static routes `3.1 KB` JS, `task verify` 12/12 green, and `task verify:visual` passed `14 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA` (incl. `wcag21a`/`wcag22a` and scrolled Console check).

Done (2026-12-26): Merged `feat/landing-showcase` (`619026a`, 22 commits) into `main` via `--no-ff` merge commit, replacing `/` with the five-act interactive landing showcase while keeping the classic tmux workspace on `/play/tmux`. Preserved `main`'s `package.json`/`pnpm-lock.yaml` (`axe-core`/`playwright-core`), `/colophon` keyboard-focusable contrast table region, and `390px` `axe-core` coverage in `scripts/verify-visual.mjs`.
