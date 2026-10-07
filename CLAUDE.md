# ralvarez.dev

Personal site and portfolio. Astro, static output, zero JS by default.

**Read `docs/README.md` first.** It defines the source-of-truth precedence
between the design docs, and they disagree in places.

Copy is generated from `docs/profile.md`. The mockups in `mockups/ui-proposals/`
are layout references only — their copy is invented and contradicts the
profile.

## Conventions

- **`docs/profile.md` wins.** It is the source of truth for all personal
  content. If a doc, a mockup, or this file disagrees with it, it is wrong.
- **Confidentiality is load-bearing.** Automation Labs work must not appear
  anywhere in this repo. The thesis idea can be explained; its source code is not public. Some socials are
  deliberately unlinked. Check `docs/profile.md` before adding content.
- **Never add a non-public project** to `src/content/projects/`. The one exception is `uns-platform`, the thesis: the idea is explained, the source is not public, so it has `source: private`, no `github` and no `demo` (the lint and the tests hold it to that).
- **No "open to work" language.** The site exists for exposure, not hiring.

## Development

Start the dev server in background mode:

```sh
pnpm astro dev --background
```

Manage it with `pnpm astro dev stop`, `pnpm astro dev status`,
`pnpm astro dev logs`.

Run `pnpm check` before every commit — it is the only thing catching
frontmatter-adjacent type errors at the content-collection boundary.

```sh
pnpm check     # astro check
pnpm build     # static output to dist/
pnpm preview   # serve dist/ — what E2E should target
```

## Architecture

- **No framework runtime; JS only where it earns it.** Pages are static HTML
  and work with scripts off. What ships is plain processed scripts: the theme
  switcher (event delegation), `FxRuntime` (scan reveal, first-visit boot) and
  the console launcher (~2 KB). The console itself, the scenes and the `/play`
  frames load only when used or only on the pages that show them. Do not add a
  framework runtime for a self-contained interaction — check the cost ladder in
  `astro-architect` first.
- **Themes are CSS custom properties** swapped by a `data-theme` attribute on
  `<html>`, with a pre-paint `is:inline` guard reading `localStorage`.
- **All 10 palettes pass WCAG AA** for text on `--bg` and `--bg-elev`. Five
  tokens were substituted from the mockup values to get there. Re-run the
  contrast audit if you change a palette — see README § Architecture notes.

## Documentation

- [Astro docs](https://docs.astro.build) — [routing](https://docs.astro.build/en/guides/routing/),
  [components](https://docs.astro.build/en/basics/astro-components/),
  [content collections](https://docs.astro.build/en/guides/content-collections/),
  [styling](https://docs.astro.build/en/guides/styling/),
  [i18n](https://docs.astro.build/en/guides/internationalization/)
- `astro-architect` skill — rendering model, collections, deployment
- `ui-ux-architect` skill — tokens, component states, WCAG@.rsk/CLAUDE.md
