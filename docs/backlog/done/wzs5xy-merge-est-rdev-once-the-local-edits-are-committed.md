---
title: 'Merge est/rdev once the local edits are committed'
priority: p2
section: ralvarez-dev
topics:
    - merge
---
The branch (axe fixes, skip link, targets) overlaps your uncommitted `ThemePicker.astro`, `StatusBar.astro` and `about.astro`. Acceptance: commit or stash them, merge (fast-forward is possible only on a clean base), `astro build` and the axe check pass.

Source: [estate handoff](../../../../claude-design/docs/plans/2026-11-21-estate-handoff.md).

Done 2026-11-21: Merged est/rdev into main (4713dd3) with the local edits stashed and restored.
