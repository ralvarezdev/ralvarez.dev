---
title: 'Motion: add tactile HUD micro-interactions and progressive scroll-driven depth'
priority: p2
section: ralvarez-dev
topics:
    - site
    - motion
    - ui
---
Elevate perceived polish across the HUD kit with cohesive, lightweight native CSS motion:
- Pointer-reactive corner-bracket lock-on and subtle hover response on cards and buttons.
- Crisp entrance choreography (`@starting-style` / spring-damped curves via design tokens) for `ThemePicker`, `Console` `<dialog>`, and mobile `Explorer` slide-over.
- Progressive CSS `animation-timeline: view()` scroll reveals on case studies and `/about` (zero scroll-jacking).

Acceptance:
- Final state is visible in HTML with JS off.
- All animations cancel cleanly under `prefers-reduced-motion: reduce` and `[data-fx-reduce]`.
- Durations and easings use tokens only (`src/styles/fx.css` / `global.css`).

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).
