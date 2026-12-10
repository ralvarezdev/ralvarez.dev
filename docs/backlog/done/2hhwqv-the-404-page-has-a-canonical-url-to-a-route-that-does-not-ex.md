---
title: The 404 page has a canonical URL to a route that does not exist
priority: p3
section: ralvarez-dev
topics:
    - web
    - web-review
---
## Why

dist/404.html declares https://ralvarez.dev/404/ as canonical while being noindex.

## Done when

No canonical is written on noindex pages.

From [the site review](../../reviews/2026-12-09-web-review-site.md).
