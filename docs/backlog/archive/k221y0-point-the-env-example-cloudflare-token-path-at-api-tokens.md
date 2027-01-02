---
title: Point the .env.example Cloudflare token path at api-tokens/
priority: p3
section: ralvarez-dev
topics:
    - secrets
    - tech-debt
resolution: dropped
---
The Cloudflare API tokens moved under `$SECRETS_DIR/personal/cloudflare/api-tokens/` (dns, redirects, tunnels, workers), but .env.example still shows the old `~/Secrets/personal/cloudflare/workers/<token-file>` path.

Update the example to `~/Secrets/personal/cloudflare/api-tokens/workers/<token-file>` (or the actual token file name) so new setups do not point at a directory that no longer exists. Keep any real token out of the repo; check for other old-looking `cloudflare/workers` references in docs/templates in the same pass.

Done when no tracked file in this repo references the old `personal/cloudflare/workers/` path (historical docs/backlog entries excluded).

Dropped (2027-01-01): exact duplicate of done item `vb2jpg`. `.env.example` already uses `~/Secrets/personal/cloudflare/api-tokens/workers/...` and no tracked file outside backlog docs references `personal/cloudflare/workers/`.
