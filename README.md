# ralvarez.dev

Personal site and portfolio. Astro, static output, zero JS by default.

**Read [`docs/README.md`](docs/README.md) first.** It defines the
source-of-truth precedence between the design docs, and they disagree in places.

| Doc | Owns |
|-----|------|
| `docs/profile.md` | All personal content. Highest precedence. |
| `docs/concept.md` | The chosen visual direction. |
| `docs/site-architecture.md` | Routes, layouts, data model, theme system. |
| `docs/brief.md` | Design rationale. Superseded in parts. |
| `docs/archive/` | Superseded exploration. Do not build from it. |

Copy is generated from `docs/profile.md`. The mockups in `docs/ui-proposals/`
are layout references only — their copy is invented and contradicts the
profile.

## Commands

```sh
pnpm install
pnpm dev       # dev server at localhost:4321
pnpm check     # astro check — run before every commit
pnpm build     # static output to dist/
pnpm preview   # serve dist/ locally
```

The dev server runs in background mode per `CLAUDE.md`:

```sh
pnpm astro dev --background
pnpm astro dev status
pnpm astro dev logs
pnpm astro dev stop
```

## Routes

| Route | Layout | Mockup | Status |
|-------|--------|--------|--------|
| `/` | Startup landing | x7 | builtbuilt |
| `/about` | Full terminal session | x1 | built |
| `/projects` | VS Code | x5 | builtbuilt |
| `/projects/[slug]` | VS Code | x5 | builtbuilt |
| `/now` | TUI dashboard | x9 | nextnext |
| `/writing` | Sticky sidebar | x3 | deferred, no content |

## Architecture notes

- **Zero JS by default.** The theme switcher is a processed script with event
  delegation, not an island. Nothing ships a framework runtime.
- **Themes are CSS custom properties** swapped by a `data-theme` attribute on
  `<html>`, with a pre-paint guard that reads `localStorage` before the font
  stylesheet loads.
- **All 7 palettes pass WCAG AA** for text on both `--bg` and `--bg-elev`, plus, plus
  the inverted pairs where an accent surface carries `--bg` text (the primary
  CTA and the /projects statusbar). Two tokens were substituted from the
  
  mockup values to get there.  Re-run `task`task tokens:audit` if you change a
  
  palette — the script is the only thing keeping that claim honest.
- **Projects come from a content collection**, not the GitHub API. Three public
  projects, hand-curated, with a Zod schema that fails the build on a bad
  entry. Never add anything that is not public.
- **Conflicting content rules:** Automation Labs work is confidential and must
  not appear anywhere in this repo. The thesis is not public. Some socials are
  deliberately unlinked. See `docs/profile.md`.

## Skills

The project pins skills via rsk — see `.rsk/rsk.mod`:

- `ui-ux-architect` — tokens, component states, WCAG
- `website-concept-architect` — design walkthrough
- `astro-architect` — rendering model, content collections, deployment