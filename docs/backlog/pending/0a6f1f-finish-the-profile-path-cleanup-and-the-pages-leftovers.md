---
title: Finish the profile path cleanup and the Pages leftovers
priority: p2
section: ralvarez-dev
topics:
    - site
    - deploy
---
The profile path fix touched eight scripts, and `docs/` and the skills still say `profile.md` in prose.

Pages leftovers: remove the custom domains, and once happy the Pages projects `kaucrow-dev` and `ralvarez-dev`; enable Web Analytics if those domains are used (Pages injected its beacon, Workers does not). The READMEs still describe the migration as pending.

Was part of `ralvaskills#n8c4wz` (landing deploy follow-ups).

Progress (2026-12-29): updated in-repo stale `profile.md` / `docs/profile.md` / `docs/site-architecture.md` references in `docs/methodology/source-of-truth.md`, `src/content.config.ts`, `src/lib/projects.ts`, and `README.md` (also removed the obsolete Pages-migration section in `README.md` and documented the live dual-Worker deploy setup and IBM Plex default). Remaining (external, owner-only): remove custom domains and delete legacy Pages projects `kaucrow-dev` and `ralvarez-dev` in the Cloudflare Dashboard, and enable Web Analytics if wanted.

Progress (2027-01-01): cleaned the remaining active `docs/profile.md` references in `src/lib/site.ts`, `src/lib/scenes/tmux/profile.ts`, `src/lib/scenes/types.ts`, `src/views/MemorialView.astro`, `src/views/ThesisView.astro`, `data/confidentiality.json`, `data/repos.json`, `scripts/lib/confidential.mjs`, `scripts/lib/content-lint.mjs`, `scripts/lib/sync.mjs`, `scripts/sync-projects.mjs`, and `docs/designs/2026-10-06-workspace-scope.md`. All remaining work on this item is external (Cloudflare Dashboard).
