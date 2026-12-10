---
status: done
project: ralvarez-dev
date: 2026-12-09
related:
  - backlog/pending/83s292-case-study-header-is-cut-off-on-phones.md
  - backlog/pending/smvh71-the-projects-index-skips-a-heading-level.md
  - backlog/done/2hhwqv-the-404-page-has-a-canonical-url-to-a-route-that-does-not-ex.md
  - backlog/pending/qde533-page-titles-follow-three-patterns.md
  - backlog/pending/73nv90-no-person-structured-data.md
  - backlog/pending/5b3n5z-the-spanish-bio-is-written-but-never-shown.md
---
# Web site review, 2026-12-09

**Verdict:** in good shape. Everything found is minor.

**Reviewed:** a static build from a copy, at 1440, 390 and 320px, plus JavaScript off.

**Not checked:** Lighthouse and field data, behaviour on Cloudflare (headers, 404, HSTS), screen reader, 200% zoom, reduced motion by eye, article pages (none exist), the play routes in the mono palette.

## Findings

| Severity | Area | Finding | Backlog |
|---|---|---|---|
| Medium | Accessibility | 23px high toggles on thesis and bus pages | ag97ex (already filed) |
| Low | Layout | case study header cut off at 390px (re-checked) | [83s292](../backlog/pending/83s292-case-study-header-is-cut-off-on-phones.md) |
| Low | Accessibility | skipped heading level on the projects index | [smvh71](../backlog/pending/smvh71-the-projects-index-skips-a-heading-level.md) |
| Low | Discoverability | canonical on the 404 page (re-checked) | [2hhwqv](../backlog/done/2hhwqv-the-404-page-has-a-canonical-url-to-a-route-that-does-not-ex.md) |
| Low | Discoverability | three title patterns (re-checked) | [qde533](../backlog/pending/qde533-page-titles-follow-three-patterns.md) |
| Low | Discoverability | no Person structured data | [73nv90](../backlog/pending/73nv90-no-person-structured-data.md) |
| Low | Content | Spanish bio never shown | [5b3n5z](../backlog/pending/5b3n5z-the-spanish-bio-is-written-but-never-shown.md) |

The stale degree comment (q3qbk5) and Pages leftovers in `_headers` (0a6f1f) are already filed.

## Design system consistency

Two font families, four weights, no arbitrary Tailwind values. `h1` and `h2` each render in three styles, partly by design (terminal scenes); text sizes include 7.5px in the scene art. Colour literals sit in the scene renderers.

## What works

No overflow at 320px, content present without JavaScript, visible focus, stretched card links, helpful empty and 404 pages, about 216 kB transferred for the home page.

## UI proposals

1. On phones, show the project metadata only as chips (83s292).
