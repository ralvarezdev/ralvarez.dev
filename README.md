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

`task deploy` needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in `.env` (see `.env.example`).

Migrating from the Pages project (`wrangler.jsonc` has `routes` commented out on purpose): deploy once
with no `routes` so the Worker is created on its `workers.dev` URL, and check it there. Only then
remove the custom domain `ralvarez.dev` from the Pages project, uncomment `routes` and deploy again.
Moving the domain has a short possible gap.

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
- **Projects come from a content collection** — Not the GitHub API. Hand-curated, with a Zod schema that fails the build on a bad entry. Never add anything that is not public.
- **`/writing` ships an empty state on purpose** — The mockup's four articles were invented and were not reproduced. Add `src/content/writing/<slug>.md` to publish; the index, sidebar and table of contents all read from the collection.
- **Confidentiality rules** — Automation Labs work is confidential and must not appear anywhere in this repo. The thesis is not public. Some socials are deliberately unlinked. See `docs/designs/2026-09-30-profile.md`.
