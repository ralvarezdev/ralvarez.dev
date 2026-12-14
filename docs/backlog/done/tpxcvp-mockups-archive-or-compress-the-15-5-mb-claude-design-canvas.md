---
title: 'Mockups: archive or compress the 15.5 MB claude-design canvas'
priority: p2
section: ralvarez-dev
topics:
    - mockups
    - maintenance
---
Audit: `mockups/` is 16.2 MB / 66 files / 59 HTML pages across 3 rounds, with root README and `archive/README.md`/`ui-proposals/README.md`. A single `claude-design/2026-10-07/index.html` is 15.5 MB and dominates the tree; the rest is tiny.

Decide whether the claude-design canvas is still needed as inline HTML: compress/minify external assets, or move the heavy canvas to archive/outside the default tree while keeping a small gallery/index and the README links working. Keep the round/index metadata current.

Done when the tree is below the 50 MB soft budget with no broken README/index links and the static checker passes.

Done 2026-12-14: canvas compressed 15.5 MB -> 1.8 MB (shared boards/assets, gitignored viewer), README/index links fixed, old broken links fixed, round READMEs added, `_shared/v1` seeded; tree 16.2 MB -> 2.4 MB; whole-tree static checker passes; file:// smoke passes (browser verifier timed out on the 27-iframe gallery networkidle).
