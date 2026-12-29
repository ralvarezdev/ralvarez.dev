---
title: Fix duplicate sitemap URL, /thesis redirect, empty /writing, and SEO tags
priority: p1
section: ralvarez-dev
topics:
    - seo
---
Live audit on `https://ralvarez.dev/` (2026-12-29):

- `src/pages/sitemap.xml.ts` emits `https://ralvarez.dev/projects/uns-platform/` twice (nav + projects); deduplicate `<loc>` entries.
- `src/pages/thesis.astro` uses `<meta http-equiv="refresh">` (HTTP 200) with a relative `<link rel="canonical" href="/projects/uns-platform">`; make canonical absolute (and track moving to an edge `301`).
- `src/pages/writing/index.astro` is excluded from nav/sitemap when empty but still indexable (`"Posts will appear here once they exist."`); set `noindex={posts.length === 0}`.
- `src/layouts/Base.astro` omits `twitter:image`.
- Trim descriptions over 160 chars on `projects/{identity,ralvaskills,uns-platform,wro-fe-2027}`.
- Follow-up: `www.ramonalvarez.com` returns `200` duplicate HTML instead of `301` redirecting to `https://ralvarez.dev/`, and apex `ramonalvarez.com` returned no IPv4 A record in local probe.
