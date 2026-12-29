---
title: 'Deploy: serve the same site on ramonalvarez.com alongside ralvarez.dev'
priority: p2
section: ralvarez-dev
topics:
    - deploy
    - cloudflare
    - seo
---
Owner requested serving the same `ralvarez.dev` site on `ramonalvarez.com` for future deploys.

Current constraint:
- `scripts/deploy.mjs` only accepts one bare hostname in `SITE_HOST` (`routes: [{ pattern: host, custom_domain: true }]`).
- `astro.config.mjs` derives one canonical `site` (`SITE_URL`, defaulting to `https://ralvarez.dev`) used for `<link rel="canonical">`, `sitemap.xml`, `robots.txt`, and `og:url`.
- `.env.example` scopes the Cloudflare API token to the zone of `SITE_HOST`.

Options to decide before deploying:
1. **Direct multi-domain serve (same Worker, canonical stays `https://ralvarez.dev`):** add optional `SITE_EXTRA_HOSTS=ramonalvarez.com` (comma-separated bare hostnames) in `scripts/deploy.mjs` so Wrangler binds each hostname with `custom_domain: true`, while keeping `SITE_URL=https://ralvarez.dev` for canonical/sitemap/OG URLs.
2. **301 redirect via Cloudflare Redirect Rules:** redirect `ramonalvarez.com` (and `www.ramonalvarez.com`) to `https://ralvarez.dev` to avoid duplicate indexing and keep one public origin.

Checklist for whichever option is chosen:
- Confirm the Cloudflare API token covers both zones (`ralvarez.dev` and `ramonalvarez.com`: `Zone > Workers Routes > Edit` and `Zone > DNS > Edit` for multi-domain, or redirect rule permissions for 301).
- Decide whether `www.ramonalvarez.com` should also be bound/redirected.
- Update `.env.example` and `Taskfile.yml` (`deploy:` task) if `SITE_EXTRA_HOSTS` is added.
- Verify `scripts/deploy.mjs --dry-run` produces the expected `wrangler.deploy.jsonc` routes before deploying.

Progress (2026-12-29): Done — `ralvarezdev` deployed to `ralvarez.dev` (`b2f6a4f5-241a-40b8-a403-eabf1c5d568d`) using `ralvarez-dev-workers`, and `ramonalvarezcom` deployed to `ramonalvarez.com` + `www.ramonalvarez.com` (`18bb1893-5f22-49f1-91fd-846e52a91d0f`) using `ramonalvarez-com-workers`. Both serve the same `dist/` with canonical `https://ralvarez.dev`.
