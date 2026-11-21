---
title: 'Site: do not gate first paint on the boot screen'
priority: p1
section: ralvarez-dev
topics:
    - landing
    - frontend

---
The boot sequence ("any key to skip") hides the page at load. Acceptance: skip it on repeat visits and under reduced motion; content is in the HTML without JS.

Source: [landing pages estate review](../../../../claude-design/docs/reviews/2026-11-21-landing-pages-estate-review.md).

Verified (est/rdev, 2026-11-21): the boot overlay (`.fxb`, opaque, z-boot) covers the page on a first visit for about 3 s; reduced motion already skipped it. Change: the boot plays once per browser (localStorage `fx-booted`, was sessionStorage per tab), so repeat visits and new tabs skip it. Probe: first visit overlay present, repeat visit and new tab absent, reduced-motion first visit absent. The first-visit gate itself is kept; whether it should go is an owner decision.
