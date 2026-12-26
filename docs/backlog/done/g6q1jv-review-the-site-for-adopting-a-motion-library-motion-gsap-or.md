---
title: Review the site for adopting a motion library (Motion, GSAP or anime.js)
priority: p3
section: ralvarez-dev
topics:
    - site
    - motion
---
Current site: Astro, zero JavaScript by default, with custom motion under `src/lib/fx` and the interactive Three.js/ASCII scenes. Review the DOM/UI pages first; scene animation may stay on its own engine. Review whether the site should adopt a JavaScript motion library on any page, and which one. Candidates:
- Motion (https://github.com/motiondivision/motion): MIT, React-first (`motion/react`), layout/shared-element transitions, gestures, scroll hooks and reduced-motion handling. The default pick for the React sites.
- GSAP (https://github.com/greensock/GSAP): free for commercial use under GreenSock's standard no-charge license (not OSI); timelines, ScrollTrigger, SplitText, Flip and MorphSVG. Selective use for a timeline-heavy landing-film or scroll story.
- anime.js (https://github.com/juliangarnier/anime): MIT; v5 shipped in December 2026 with breaking changes from v4 and no React layer.

The site already carries motion built with CSS, WAAPI and `@ralvarez-ts/ui-landing`. Review where a library would earn its bundle and cleanup cost (hero or landing film, scroll storytelling, shared-element or list transitions) rather than replacing working CSS/WAAPI for its own sake.

Keep the constraints the site already gates: final state in HTML, reduced motion and JavaScript off read correctly, no scroll-jacking, axe/contrast clean, LCP/CLS and gzip budgets, one motion system per project, and lazy-load the library outside the entry chunk if adopted.

Done when the review records a decision with evidence: which page or device (if any), which library (or stay CSS-first), and the measured cost. No code change until that decision.

Update (2026-12-26): premise corrected — neither Three.js nor `@ralvarez-ts/ui-landing` is installed in `package.json`; the site has zero client runtime dependencies, custom Canvas 2D scenes under `src/lib/scenes/*`, and DOM motion/View Transitions under `src/lib/fx/*` (`2.3-14.2 KB` gzipped JS per route). Review finding: stay on Astro 7 with the two-tier split (custom Canvas 2D engine for scenes; CSS/WAAPI-first for DOM motion). Next step to close with measured gzip cost: spike vanilla `motion` (no React) vs native CSS/WAAPI vs GSAP in Storybook via [bb5g9w](bb5g9w-motion-build-storybook-motion-spikes-css-waapi-vs-motion-vs.md).

See [2026-12-26 motion and experience review](../../reviews/2026-12-26-motion-and-experience-review.md).

Resolution (2026-12-26): stay on Astro 7 with native CSS/WAAPI for DOM motion and the custom Canvas 2D engine for scenes (`2.9-15.8 KB` gzipped JS post-Wave-2, zero client runtime dependencies). Revisit only if a future timeline-heavy feature outgrows CSS/WAAPI.
