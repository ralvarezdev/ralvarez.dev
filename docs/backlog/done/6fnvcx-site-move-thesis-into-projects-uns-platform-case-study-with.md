---
title: 'Site: move /thesis into /projects/uns-platform case study with redirect'
priority: p1
section: ralvarez-dev
topics:
    - site
    - content
    - projects
---
Publish `src/content/projects/uns-platform.md` (`source: private`, no `github`, no `demo`) featuring `BusScene` as its interactive diagram, and replace `/thesis` with a redirect to `/projects/uns-platform` (`docs/designs/2026-10-07-claude-design.md` Q1).

Acceptance:
- `uns-platform` renders cleanly in `/projects` and `/projects/uns-platform` with no repo/demo link.
- `/thesis` redirects cleanly and `links:check` / `confidential:check` / `content:lint` pass.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).

Done (2026-12-26): Verified via task content:lint, task check, task build, task links:check (480 links/18 pages), task confidential:check (48 files), and task tokens:audit (10 palettes pass AA).
