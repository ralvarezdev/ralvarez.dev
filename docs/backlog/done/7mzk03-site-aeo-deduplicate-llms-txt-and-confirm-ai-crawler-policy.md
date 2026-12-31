---
title: 'Site AEO: deduplicate llms.txt link and confirm AI-crawler policy'
priority: p3
section: ralvarez-dev
---
2026-12-31 `audit_aeo.py dist` check (`ralvarez.dev` already publishes `llms.txt` via `src/pages/llms.txt.ts` -> `dist/llms.txt`):
- `warn`: `llms-duplicate-links` - `https://ralvarez.dev/projects/uns-platform` appears twice in `llms.txt`.
- `gap`: `llms-full-missing` - optional; only add if full-text parity helps agents.
- `root`: 2,162 raw HTML words, `h1=1`, `defect: 0`.

Done means: deduplicate the repeated `uns-platform` entry in `llms.txt`, decide and record AI-crawler `robots.txt` policy (training vs search vs user fetch), verify live `/llms.txt` and `/robots.txt` headers with `aeo-reviewer`.

Done 2026-12-31: removed hardcoded duplicate `## Thesis` `/projects/uns-platform` link in `src/pages/llms.txt.ts` (`getPublicProjects()` is the single source of truth). 283 tests and `pnpm build` pass; `audit_aeo.py dist` reports `defect: 0, warn: 0, gap: 1` (`llms-full-missing` optional). `robots.txt` stays allow-all pending owner AI-crawler policy decision.
