---
title: 'Landing: inventory and author personal apps, sites and projects via site-authoring'
priority: p1
section: ralvarez-dev
topics:
    - site
    - content
    - landing
related:
    - ralvarez-dev#00sym9
    - ralvarez-dev#2bz15x
---
- Run a `site-authoring` / `site-add-project` interview with the owner to inventory additional projects, personal apps, and live sites to feature on the landing page.
- Classify each candidate explicitly: public GitHub repo (allowlist in `data/repos.json` + case study in `src/content/projects/`), live site / personal app with public URL, or private-source concept (like `uns-platform`, no repo link; evaluate schema updates if live-site-only or concept items need structured frontmatter).
- Update `docs/designs/2026-09-30-profile.md` first (keeping Automation Labs work strictly excluded and every fact owner-confirmed), mirror in `src/lib/site.ts`, and keep `tests/profile-parity.test.ts`, `task content:lint`, and `task confidential:check` green.
- Acceptance: owner-approved entries landed in `profile.md` and site data/content with zero invented copy and `task verify` green.
