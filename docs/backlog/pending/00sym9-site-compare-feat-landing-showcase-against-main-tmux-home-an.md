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

Progress (2026-12-26): Owner prefers the interactive landing showcase and wants to expand it with personal apps, live sites, the full verified tech stack, and deeper tactile motion craft. Content inventory and profile/project updates landed on `main` via `css4z1`; follow-up landing implementation is tracked in `6jema0` and `1ahsq2`. Next decision: merge `feat/landing-showcase` into `main` now or rebase it onto `main` first.
