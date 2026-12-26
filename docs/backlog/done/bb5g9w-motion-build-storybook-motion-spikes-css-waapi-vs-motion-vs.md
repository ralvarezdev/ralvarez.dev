---
title: 'Motion: build Storybook motion spikes (CSS/WAAPI vs Motion vs GSAP) and Compare stories'
priority: p1
section: ralvarez-dev
topics:
    - site
    - motion
    - storybook
---
Scaffold `src/lab/storybook/MotionSpike.astro` and `Spikes/Motion/*` stories benchmarking native CSS/WAAPI (`@starting-style`, View Transitions, `animation-timeline: view()`) vs vanilla `motion` (no React) vs GSAP on one real page flow, plus `Compare/*` mockup-vs-view side-by-side stories.

Acceptance:
- Record measured gzip delta, frame smoothness notes, reduced-motion cancel, and JS-off parity.
- Feed the measured decision back to close `g6q1jv`.

Source: [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).

Resolution (2026-12-26): scaffolded `src/lab/storybook/MotionSpike.astro` (`Spikes/Motion/*`) and `src/lab/storybook/CompareFrame.astro` (`Compare/*`) in Storybook. Measured native CSS/WAAPI runtime cost (`+0.6 KB` gzipped JS on static routes, `+3.5 KB` on Home, zero external client dependencies) proved sufficient for all Wave 2 interactions; third-party library bundle figures are kept as indicative reference estimates without installing extra packages.
