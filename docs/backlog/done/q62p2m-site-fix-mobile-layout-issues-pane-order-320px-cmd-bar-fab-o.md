---
title: 'Site: fix mobile layout issues (pane order, 320px cmd bar, FAB overlap, wraps)'
priority: p1
section: ralvarez-dev
topics:
    - site
    - responsive
    - mobile
---
Four mobile findings from the `2026-12-26` captures:
1. `.embedded .p1 { order: 3 }` in `src/components/scenes/TmuxSession.astro:395` reorders panes to `// 0 -> // 2 -> // 1` on tablet and mobile.
2. At `320px`, the Home tmux command bar clips `: press : and type a command, try hel` (drops the `p`).
3. The floating `40x40px` `>_` console FAB (`fxc-launch`) sits over resting prose at `390px`/`320px` and is under `44px`.
4. Keyboard hint `[j] [k] move · [Enter] open` appears on touch screens; `--illustrative` splits mid-flag on `/thesis`; `www.linkedin.com/in/ralv / arezdev` wraps awkwardly on `/about`.

Acceptance:
- Consistent pane numbering across breakpoints.
- Non-clipped `320px` prompt hint.
- Console trigger is at least `44px` and never overlaps resting prose on initial load.
- Touch-appropriate hints (`@media (hover: hover)` or equivalent) and clean narrow-screen wraps (`white-space: nowrap` on `--illustrative`, drop `www.` from LinkedIn display text).

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).
