# ralvarez.dev — agent guide

Personal site and portfolio for Ramón Álvarez. Astro, static output, zero JS by default.
Deployed at https://ralvarez.dev.

**Read `docs/methodology/source-of-truth.md` first** — it defines the source-of-truth precedence between the design
docs, and they disagree in places. Copy is generated from `docs/designs/2026-09-30-profile.md`; the mockups in
`mockups/ui-proposals/` are layout references only and their invented copy contradicts the
profile.

## Commands

- `pnpm check` — Astro typecheck. Run it before every commit; it is the only thing catching
  frontmatter-adjacent type errors at the content-collection boundary.
- `pnpm test` — Vitest suite (~228 tests: confidentiality, content lint, theme contrast,
  projects, sync, publishing, profile parity, scenes).
- `pnpm build` — static output to `dist/`; `pnpm preview` serves `dist/` (what E2E should target).
- `pnpm astro dev --background` — dev server in the background, managed with
  `pnpm astro dev stop|status|logs`.
- `task storybook` / `pnpm storybook` — the component workshop on :6006: every
  component, layout, extracted view and mockup, over the site's own themes.
  `task storybook:build` writes the static build to `storybook-static/`
  (gitignored). `task storybook:mockups` regenerates the mockup gallery
  (`-- --check` verifies it).
- `task verify` — the full pre-commit gate: `check` + `fonts:check` + `content:lint` + `test` +
  `build` + `storybook:build` + `links:check` + `confidential:check` + `tokens:audit` + `console:verify`.
- Also: `task projects:sync` (GitHub vs `data/repos.json`), `task smoke`, `task size`,
  `task changelog`, `task deploy` (hostname from `SITE_HOST` in `.env` via `scripts/deploy.mjs`; no routes in
  `wrangler.jsonc`; unset = workers.dev only).

Run `task verify` before declaring work done.

## Layout

- `src/content/projects/*.md` — the portfolio (klevor, ralvaskills, uns-platform, vtitan);
  `src/content/writing/*.md` is intentionally empty. Schemas and visibility rules live in
  `src/content.config.ts`, `src/lib/publish.ts` and `src/lib/content.ts`.
- `src/lib/site.ts` mirrors `docs/designs/2026-09-30-profile.md` (identity); `docs/designs/2026-09-30-profile.md` is the source of
  truth. `src/pages/`, `src/components/`, `src/layouts/` are the site.
- `data/repos.json` — allowlist of public repos; `data/confidentiality.json` — approved employer
  mention phrases.
- `scripts/*.mjs` — `sync-projects`, `smoke`, `check-confidential`, `check-links`, `lint-content`,
  `report-size`, and the `hooks/content-guard.mjs` PostToolUse guard.
- `mockups/` — `archive/` and `ui-proposals/` are static design references, not sources.
- `docs/` — see Reference.

## Conventions (non-obvious only)

- **`docs/designs/2026-09-30-profile.md` wins.** It is the source of truth for all personal content. If a doc, a
  mockup or this file disagrees with it, it is wrong.
- **Confidentiality is load-bearing.** Automation Labs work must not appear anywhere in this
  repo. The thesis idea can be explained; its source is not public, and some socials are
  deliberately unlinked. Check `docs/designs/2026-09-30-profile.md` before adding content.
- **Never add a non-public project** to `src/content/projects/`. The one exception is
  `uns-platform` (the thesis): `source: private`, no `github`, no `demo` — the lint and tests
  enforce it.
- **No "open to work" language.** The site exists for exposure, not hiring.
- **No framework runtime; JS only where it earns it.** Pages are static HTML and work with
  scripts off; what ships is plain processed scripts (theme switcher, `FxRuntime`, the ~2 KB
  console launcher). Do not add a framework runtime for a self-contained interaction.
- **Themes are CSS custom properties** swapped by `data-theme` on `<html>`, with a pre-paint
  `is:inline` guard reading `localStorage`.
- **All 10 palettes pass WCAG AA** for text on `--bg`/`--bg-elev`; five tokens were substituted
  from the mockups to get there. Re-run the contrast audit if you change a palette.
- **Content is hand-curated, never generated.** Do not invent copy.

## Agent surfaces

- **Static site, no MCP and no API.** `robots.txt`, `sitemap.xml` and `console.json`
  (`src/pages/console.json.ts`, a JSON endpoint) are the machine-readable surfaces today.
  Routes: `/`, `/projects`, `/projects/[slug]`, `/now`, `/about`, `/writing`, `/thesis`,
  `/memorial`, `/play/*`. `/404` and `/play/*` are `noindex`.
- **Not built (planned):** `llms.txt`, `/.well-known/agent-card.json`, `rss.xml`, and schema.org
  `ld+json`. Evaluate before adding — an MCP server for a portfolio is over-engineered; the
  `site-*` skills and Astro content collections already manage content.
- **Skills:** local `site-add-project`, `site-authoring`, `site-profile-edit`, `site-update-now`,
  `site-write-post`; pinned via `rsk`: astro-architect, ui-ux-architect, website-concept-architect,
  repo-tooling-architect, secrets-architect, ci-cd-architect, docker-architect.

## Boundaries

- **Always:** run `task verify` before done; check `docs/designs/2026-09-30-profile.md` before adding content; keep
  the confidentiality tests green.
- **Ask first:** adding or changing a project, a palette, or any personal content; making the
  repo public; touching `mockups/`.
- **Never:** commit or push unless asked; add Automation Labs work; invent copy; put secrets in
  docs; modify `docs/backlog/project.md`, which the owner tracks by hand.

## Reference

- `docs/methodology/source-of-truth.md` — doc precedence (read first)
- `docs/designs/2026-09-30-profile.md` — personal source of truth
- `docs/designs/2026-05-24-site-architecture.md`, `docs/designs/2026-09-30-concept.md`, `docs/designs/2026-05-24-design-brief.md` — design specs
- `docs/backlog/project.md`, `docs/plans/2026-11-02-ralvarez-dev-roadmap-tracker.md` — live backlog and roadmap
- `README.md` — architecture notes and the console

## Documentación
- Structure and conventions: `docs/README.md`
- Architecture decisions: `docs/adr/` — read before structural changes; never edit the body of an accepted ADR
- Pending work: `docs/backlog/pending/` (one file per item); loose ideas go to `docs/ideas/`
- New docs start from `docs/templates/` and carry frontmatter
- On a relevant change: update `CHANGELOG.md` and, if warranted, add `docs/changes/`
