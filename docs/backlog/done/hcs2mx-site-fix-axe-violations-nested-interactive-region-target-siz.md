---
title: 'Site: fix axe violations (nested-interactive, region, target-size)'
priority: p1
section: ralvarez-dev
topics:
    - site
---
axe reports `nested-interactive` (3, serious), `region` (1) and `target-size` (3 on desktop, 5 on mobile) on the home page in both themes. Acceptance: axe clean in light, dark, desktop and mobile; add the check to the test suite.

Source: [estate review, section 11](../../../../claude-design/docs/reviews/2026-11-21-landing-pages-estate-review.md#11-measured-results).

Done (2026-12-26): `playwright-core` `1.64.1` and `axe-core` `4.14.0` are now
installed as devDependencies and enforced by `task verify:visual`
(`scripts/verify-visual.mjs`) across 6 routes at `1440px` and `390px` (axe
critical/serious) plus `<24px` target sizes across `1440/768/390/320px`. Fixed
the remaining contrast/link-underline/scrollable-region issues on `/robotics`
and `/colophon`. Verified `pnpm build && task verify:visual` exits 0 alongside
`pnpm lint && pnpm check && pnpm test` (254/254 passed).
