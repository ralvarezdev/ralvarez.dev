---
title: 'Site: render static HTML fallback in TmuxSession for JS-off and freeze'
priority: p0
section: ralvarez-dev
topics:
    - site
    - a11y
    - frontend
---
With JavaScript disabled (`fx-jsoff-home.png`), `// 0 WHOAMI` and `// 1 HEX.CORE` render blank because `src/components/scenes/TmuxSession.astro` ships blank whitespace in `<pre data-tmux-art>` and an empty `<div data-tmux-script>`, leaving identity only in `.sr` nodes. Also `?freeze=2.5` leaves `$ who` mid-type.

Acceptance:
- Server-render static ASCII name art, `$ whoami` / `$ cat focus` lines, and a static `HEX.CORE` fallback so `/` reads cleanly with JS off (matching `/about`).
- Honor `?freeze=<t>` on the tmux typewriter so deterministic captures render the settled frame.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).
