---
title: 'Site: add agent and discoverability surfaces (llms.txt and CreativeWork JSON-LD)'
priority: p2
section: ralvarez-dev
topics:
    - site
    - seo
    - agent-surfaces
---
Home already emits `Person` JSON-LD (`src/lib/structured-data.ts`). Extend machine-readable surfaces without adding a runtime or MCP server:
- Generate `/llms.txt` from `src/lib/site.ts` and public projects.
- Emit `CreativeWork` / `SoftwareSourceCode` JSON-LD on `/projects/[slug]` (omitting `codeRepository` for `uns-platform`).
- Evaluate whether `/.well-known/agent-card.json` earns its keep.

Acceptance:
- Generated outputs pass `confidential:check` (no employer details beyond approved phrases, no private repos) and stay in sync with `profile.md`.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Done (2026-12-26): Verified via task content:lint, task check, task build, task links:check (480 links/18 pages), task confidential:check (48 files), and task tokens:audit (10 palettes pass AA).
