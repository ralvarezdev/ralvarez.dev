---
title: 'Astro build fails: klevor.md frontmatter lost its folded-scalar indentation'
priority: p2
section: ralvarez-dev
---
Astro build fails at src/content/projects/klevor.md:5 - an uncommitted working-tree edit dropped the two-space indentation under `summary: >-`, so the folded scalar no longer parses and the site dist cannot be refreshed.

Note: this is the owner's own WIP edit; the fix is reindenting the two summary continuation lines. Effort: S.
