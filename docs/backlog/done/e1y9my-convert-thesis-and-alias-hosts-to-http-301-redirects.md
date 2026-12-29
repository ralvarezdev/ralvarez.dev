---
title: Convert /thesis/ and alias hosts to HTTP 301 redirects
priority: p2
section: ralvarez-dev
topics:
    - seo
    - deploy
---
Follow-ups from SEO audit (2026-12-29):

- `/thesis/` still uses `<meta http-equiv="refresh">` (HTTP 200) instead of an edge `301` to `https://ralvarez.dev/projects/uns-platform/`.
- `www.ramonalvarez.com` serves duplicate HTTP `200` content instead of `301` redirecting to `https://ralvarez.dev/` (canonical already points to `ralvarez.dev`).
- Apex `ramonalvarez.com` returned no IPv4 A record and failed IPv6 connect in local probe; verify Cloudflare DNS/proxy records.
