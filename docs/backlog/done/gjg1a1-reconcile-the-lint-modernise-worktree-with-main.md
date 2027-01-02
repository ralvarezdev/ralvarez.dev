---
title: Reconcile the lint/modernise worktree with main
priority: p2
section: ralvarez-dev
---
Worktree `~/Dev/active/projects/ralvarezdev/ralvarez.dev-lint`, branch `lint/modernise` @ `5695f92` (2026-12-20): 11 commits ahead of `main`, 11 unique, conflicts. 2 dirty files; diffs saved to `~/Backups/sweep-records-2026-12-27/worktrees-2026-12-28/dev-lint.*`.

Found in the 2026-12-28 worktree sweep. Decide: merge or rebase, or discard.

## Decision update (2026-12-28)

Re-plan 2026-12-28: rebasing the whole branch is no longer the right move. (1) The TS 7 upgrade (`edb396c`) conflicts with main's deliberate TS 6 pin - main's `mise.toml` notes astro check refuses TypeScript 7. (2) Main now has its own `biome.json` with astro and content-markdown exclusions, superseding `c1a7e04`. (3) Main carries 218 biome warnings across src, so the branch's four lint-fix commits are stale partial fixes against much larger debt; a fresh pass against current main is cheaper. Branch and worktree kept for now; patches saved as `ralvarezdev.lint-modernise.{commits,dirty}.patch` in `~/Backups/sweep-records-2026-12-27/worktrees-2026-12-28/`.

Progress (2027-01-01): worktree `../ralvarez.dev-lint` was already removed, `k221y0` was rescued (`2bccf49`) and dropped as duplicate of `vb2jpg`, and local branch `lint/modernise` (`10e5def`) was deleted with owner approval.
