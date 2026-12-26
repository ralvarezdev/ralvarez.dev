---
title: 'Landing: build interactive Tech-to-Work stack matrix and filterable apps/sites showcase'
priority: p1
section: ralvarez-dev
topics:
    - site
    - landing
    - motion
    - ux
related:
    - ralvarez-dev#00sym9
    - ralvarez-dev#css4z1
    - ralvarez-dev#y3c7gp
---
- Upgrade `EngineeringDossier.astro` and `src/lib/site.ts` to surface all verified skill groups from `docs/designs/2026-09-30-profile.md` (Languages, Go/Backend, Messaging/Data, AI & Agents, Tooling/DevOps, Frontend, Edge Hardware) as an interactive Tech-to-Work provenance matrix: hovering or clicking any skill/domain cross-highlights matching projects, personal apps, and sites (decoupled `hovered ?? selected` state, accent border/badge highlights, never `opacity < 1` on text, full static HTML with JS off).
- Add a filterable "Apps, sites & builds" showcase band below the flagship live-canvas showcases in `SystemsShowcase.astro`, using scoped local View Transitions (`html[data-vt="local"]`) so category filtering never hijacks the root circular theme wipe. Consumes owner-confirmed entries from `css4z1` while keeping flagship systems and secondary builds visually distinct.
- Add Storybook `Landing/*` coverage and unit tests; keep `/` JS budget `<= 30 KB` gzipped with zero client framework dependencies and WCAG 2.2 AA across all 10 palettes.
