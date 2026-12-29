---
title: Read the git metadata in build-hud.mjs without the git CLI
priority: p3
section: ralvarez-dev
topics:
    - sdk
    - git
---
`scripts/build-hud.mjs:193,207,210,298,310` calls `execFileSync('git', ...)` for log dates, subjects, commit count and the short HEAD.

Action: keep the CLI (it is a build script of a site that already has git) or adopt `isomorphic-git` and record the decision.

Done when: the choice is recorded and the script reads the same values.

Resolution (2026-12-29): recorded decision in `scripts/build-hud.mjs` to keep `execFileSync('git', ...)` rather than adding `isomorphic-git`, because `build-hud.mjs` is a throwaway `prototypes/hud` script run inside a git-required dev repo.
