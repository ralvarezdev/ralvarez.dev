# ralvarez.dev

Personal site and portfolio, built with Astro. Static output, zero JS by default.

**Note:** Read [`docs/methodology/source-of-truth.md`](docs/methodology/source-of-truth.md) first. It defines the source-of-truth precedence between the design docs, which disagree in places.

---

## Documentation

- **`docs/designs/2026-09-30-profile.md`** — All personal content. Highest precedence.
- **`docs/designs/2026-09-30-concept.md`** — The chosen visual direction.
- **`docs/designs/2026-05-24-site-architecture.md`** — Routes, layouts, data model, theme system.
- **`docs/designs/2026-05-24-design-brief.md`** — Design rationale. Superseded in parts.
- **`mockups/archive/`** — Superseded exploration. Do not build from it.

Copy is generated from `docs/designs/2026-09-30-profile.md`. The mockups in `mockups/ui-proposals/` are layout references only; their copy is invented and contradicts the profile.

---

## Commands

```sh
pnpm install
pnpm dev       # dev server at localhost:4321
pnpm check     # astro check — run before every commit
pnpm build     # static output to dist/
pnpm preview   # serve dist/ locally
pnpm test      # vitest run
```

Or through the task runner, which is the discoverable entry point:

```sh
task            # list all tasks
task verify     # check, tests, build, links, confidentiality and token audit — the pre-commit gate
task deploy     # verify, then deploy dist/ as a Cloudflare Worker (static assets)
```

`task deploy` needs `CLOUDFLARE_API_TOKEN_FILE` (or `CLOUDFLARE_API_TOKEN`) and `CLOUDFLARE_ACCOUNT_ID` in `.env` (see `.env.example`),
plus `SITE_HOST` (a bare hostname such as `ralvarez.dev`) for a custom domain; unset deploys on `workers.dev` only.
The hostname is configuration, not code: `scripts/deploy.mjs` writes a git-ignored `wrangler.deploy.jsonc`
with the custom-domain route and runs wrangler against it (`node scripts/deploy.mjs --dry-run` to inspect);
`task deploy` also passes `https://$SITE_HOST` to the build as `SITE_URL` (Astro `site`).
Alias domains can be set in `SITE_EXTRA_HOSTS` (comma-separated, e.g. `ramonalvarez.com,www.ramonalvarez.com`); when
paired with `SITE_EXTRA_API_TOKEN_FILE` (or `SITE_EXTRA_API_TOKEN`), `scripts/deploy.mjs` deploys a dedicated redirect
Worker (`scripts/redirect-worker.mjs`, 301 to `https://$SITE_HOST`) using that zone's own token.

The site is live on Cloudflare Workers (static assets) on `ralvarez.dev`, with `ramonalvarez.com` and
`www.ramonalvarez.com` redirecting to `https://ralvarez.dev`.

The dev server runs in background mode per `CLAUDE.md`:

```sh
pnpm astro dev --background
pnpm astro dev status
pnpm astro dev logs
pnpm astro dev stop
```

---

## Routes

| Route | Layout | Mockup | Status |
|-------|--------|--------|--------|
| `/` | Startup landing | x7 | built |
| `/about` | Full terminal session | x1 | built |
| `/projects` | VS Code | x5 | built |
| `/projects/[slug]` | VS Code | x5 | built |
| `/now` | TUI dashboard | x9 | built |
| `/writing` | Sticky sidebar | x3 | built, empty state |
| `/writing/[slug]` | Sticky sidebar | x3 | built, no posts yet |

The repository also has `/thesis`, `/memorial`, `/play/*` (`bus`, `lidar`, `name`, `tmux`), `/console.json`, `/sitemap.xml` and a 404 page, which are not in the table above.

---

## Architecture notes

- **Zero JS by default** — The theme switcher is a processed script with event delegation, not an island. Nothing ships a framework runtime.
- **Themes are CSS custom properties** — Swapped by a `data-theme` attribute on `<html>`, with a pre-paint guard that reads `localStorage` before the font stylesheet loads.
- **All 10 palettes pass WCAG AA** — For text on both `--bg` and `--bg-elev`, plus the inverted pairs where an accent surface carries `--bg` text (the primary CTA and the status bar), the state colours (`--success`, `--warn`, `--danger`) as text and as 8% chip tints, plus a non-text check at 3:1 for control boundaries. Five tokens were substituted from the mockup values to get there (two `--accent-3`, three `--danger`), and two 12-digit hex values were invalid CSS that the browser was silently discarding. Re-run `task tokens:audit` if you change a palette; the script is the only thing keeping that claim honest.
- **Palettes are grouped** — Seven real editor themes under "Editor", three cinematic ones (Blade Runner 2049, Synthwave, Cyberpunk 2077) under "Cinematic". Grouping keeps the original proposition intact: put this site in the theme you work in.
- **Font budget** — Six pairings, nine families (the `@fontsource` packages in `package.json`). The default pairing (IBM Plex Sans + IBM Plex Mono) is imported by the layout; the other five load only when picked, from `src/styles/fonts/*.css`, via `loadPairingCss()` in `src/lib/fonts.ts`. Every file shipped is a family and weight a pairing uses (IBM Plex 400-700, Space Mono 400/700, variable fonts elsewhere); nothing else loads. Change a pairing with `task fonts:build`, never by hand.
- **Projects come from a content collection** — Not the GitHub API. Hand-curated, with a Zod schema that fails the build on a bad entry. Never add anything that is not public.
- **`/writing` ships an empty state on purpose** — The mockup's four articles were invented and were not reproduced. Add `src/content/writing/<slug>.md` to publish; the index, sidebar and table of contents all read from the collection.
- **Confidentiality rules** — Automation Labs work is confidential and must not appear anywhere in this repo. The thesis is not public. Some socials are deliberately unlinked. See `docs/designs/2026-09-30-profile.md`.

---

## License

Source code in this repository is licensed under the [MIT License](LICENSE). Personal content (prose, bio, case-study text, profile data, and in-memoriam text and pixel art in `src/lib/memoriam-art.ts`) is **All Rights Reserved** — © 2027 Ramón Álvarez.
