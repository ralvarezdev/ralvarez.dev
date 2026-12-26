---
title: 'Audit hardcoded hex literals in src/ TS and Astro files'
priority: p3
section: ralvarez-dev
topics:
    - css
    - tokens
related:
    - ralvaskills#t9w3nx
---
The 2026-12-26 cross-site survey found `ralvarez.dev` already enables Biome CSS and `erasableSyntaxOnly` with 0 CSS hex literals outside tokens, but 8 hardcoded hex literals remain in `src/` TS/Astro files.

Done when each literal is moved to a CSS custom property or shared theme constant, or justified inline if required for canvas/SVG/meta output.

Done (2026-12-26): Verified via task content:lint, task check, task build, task links:check (480 links/18 pages), task confidential:check (48 files), and task tokens:audit (10 palettes pass AA).
