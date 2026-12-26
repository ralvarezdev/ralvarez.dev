---
title: 'Tooling: sync upgraded ralvaskills (motion-designer, landing-page-designer, astro-architect)'
priority: p2
section: ralvarez-dev
topics:
    - tooling
    - skills
    - motion
related:
    - ralvarez-dev#00sym9
---
- After `motion-designer` (`1.3.0`), `landing-page-designer` (`1.5.0`), and `astro-architect` (`1.4.0`) in `../../ralvarez-ai/ralvaskills` are committed and published to the registry, update pinned versions in `.rsk/` (and evaluate installing `motion-designer` and `landing-page-designer` alongside `astro-architect` and `ui-ux-architect`) so local digests reflect the updated craft standards.
- Verify `.rsk/rsk.lock`, `.rsk/SKILLS.md`, and `task verify` stay green.

Progress (2026-12-26): `ralvaskills` commit `5eec51c` (`motion-designer` `1.3.0`, `landing-page-designer` `1.5.0`, `astro-architect` `1.4.0`) was pushed to `origin/main` (auto-publish running on GitHub); ready to sync via `rsk update` once the registry index updates.
