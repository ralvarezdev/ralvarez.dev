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
