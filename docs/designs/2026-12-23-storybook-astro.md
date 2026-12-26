---
status: draft
project: ralvarez.dev
date: 2026-12-23
related: ["plans/2026-12-23-storybook-astro.md", "designs/2026-05-24-site-architecture.md", "designs/2026-10-07-claude-design.md"]
---

# Storybook for the whole site

## Approach

Make Storybook the **single design surface** for ralvarez.dev: the shared kit,
the layouts, every route as a view, the canvas scenes, and every mockup set
including the archived one. It stays a **development-only** tool.

Tool: [Storybook Astro](https://storybook-astro.org/) (`@storybook-astro/framework`
2.x) on Storybook 11. Storybook has no official Astro framework; this community
one is the only option that server-renders `.astro` components with props,
slots, `astro:assets` and HMR. Astrobook was considered as the lighter
alternative but has far less coverage and documentation.

What "migrate everything" means here, precisely:

- **Every surface gets a Storybook entry**: each component, layout, route view,
  scene and mockup HTML file is reachable from the sidebar.
- **Sources are not deleted.** Mockups stay in `mockups/` and pages stay in
  `src/pages/`; Storybook references or renders them. Deleting or moving
  mockups is a separate decision that needs owner approval (the repo's
  "ask first: touching `mockups/`" boundary).
- **The archive is displayed, never rebuilt.** `mockups/archive/` is superseded
  and must never be built from; its entries are labelled reference-only.

Three render strategies, chosen per surface:

| Surface | Strategy | Why |
|---|---|---|
| `hud/`, `fx/`, root components, scenes | Render the component directly with props | They are presentational |
| Layouts (`Base.astro`, `WritingLayout`, `IdeLayout`, `CaseStudy`, …) | Render the fragment directly; for `Base`, story the extracted body chrome, not the full document | A full `<!doctype html>` inside Storybook's canvas is a nested document |
| Pages (`src/pages/*.astro`) | Extract the page body into `src/views/<Name>.astro`, story the view | Pages own routing and collections; views take plain data |
| Mockups (all sets) | `iframe` a served static HTML file | They are static HTML, not components; the archive must not be rebuilt |

Views and mockups are the two risky paths, so the plan proves each with a
spike before the breadth work.

Styling is the site's own: the preview imports `tokens.css`, `global.css`,
`type.css` and the default font pairing, and the toolbar drives the same
`data-theme` attribute (from `src/lib/themes.ts`) and reduced-motion attribute
(from `src/lib/fx/constants.ts`) the site uses. No forked palette list.

Stories are prop-driven and contain **no personal or employer content** and no
invented site copy. Content-dependent views take typed fixtures from
`stories/fixtures.ts`, written in obviously generic language. The one exception
is the mockup gallery, which displays the existing mockup files verbatim,
invented copy included, clearly labelled.

Node is a real constraint: Storybook 10+ needs Node 22.19+, and recent Astro 7
releases need 22.23.4+. `mise.toml` pins Node 22 (latest 22.x), but
`package.json` says `>=22.12.0`; bump `engines` to `>=22.23.4`.

## Coverage inventory

| Group | Source | Story title | Notes |
|---|---|---|---|
| HUD kit | `src/components/hud/*.astro` | `Kit/HUD/<Name>` | all presentational |
| FX kit | `src/components/fx/*.astro` | `Kit/FX/<Name>` | motion parameters |
| Root components | `src/components/*.astro` | `Kit/<Name>` | `Console` and `Masthead` need theme/runtime context |
| Scenes | `src/components/scenes/*.astro` | `Scenes/<Name>` | fixed props, reduced motion |
| Layouts | `src/layouts/Base.astro` + page layouts | `Layouts/<Name>` | `Base` via `PageChrome` fragment |
| Views | `src/pages/**/*.astro` | `Views/<Route>` | after extraction; `play/*` shares `PlayView` |
| Mockups | `mockups/<topic>/<date>/**/*.html` (tracked) | `Mockups/<topic>/<path>` | iframe, generated |

No hard-coded counts: the coverage test derives the expected set from the
filesystem, so adding a component or mockup without a story fails.

## Components and interfaces

### Configuration

`.storybook/main.ts`

```ts
export default {
  stories: ['../src/**/*.stories.@(ts|tsx|js|jsx|mjs)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook-astro/framework',
  staticDirs: [{ from: '../mockups', to: 'mockups' }, '../public'],
  core: { disableTelemetry: true },
};
```

`staticDirs` is what makes the mockup iframes resolve; `public/` supplies the
favicon and social assets. Telemetry is off.

`.storybook/preview.ts`

- Imports `tokens.css`, `global.css`, `type.css` and `fonts/inter.css` in the
  order `Base.astro` uses.
- `globalTypes.palette`: all 10 themes from `themes` in `src/lib/themes.ts`,
  grouped Editor/Cinematic.
- `globalTypes.motion`: on / reduced.
- A decorator sets `data-theme` and the `ATTR.reduce` attribute from
  `src/lib/fx/constants.ts` on `document.documentElement`, and clears them on
  unmount.
- Default parameters: `layout: 'centered'`, backgrounds from `--bg`.

### Story conventions

CSF 3, typed meta, colocated next to the component:

```ts
import type { Meta, StoryObj } from '@storybook-astro/framework';
import Chip from './Chip.astro';

const meta = {
  title: 'Kit/HUD/Chip',
  component: Chip,
  args: { label: 'Tag' },
} satisfies Meta<typeof Chip>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
export const Accent: StoryObj<typeof meta> = { args: { tone: 'accent' } };
```

- `Default` plus one story per visual state or prop that changes the render.
- `argTypes` document enums; controls do the rest.
- Every story has a one-line `tags`/`parameters.docs.description` when the
  state is not self-explanatory.
- Page views and mockups use `parameters.layout: 'fullscreen'`.

### Views: the extraction contract

`src/pages/` keeps routing and data loading. The body moves to
`src/views/<Name>.astro` with an explicit `Props`:

- Takes plain data and primitives (`project`, `posts`, `pathname`), never reads
  collections, `Astro.params` or `Astro.url` itself.
- Does not import `Base`; the page wraps it: `<Base …><HomeView … /></Base>`.
- Page-level layouts (`WritingLayout`, `IdeLayout`, `CaseStudy`) stay layout
  fragments used by the views.

This is a production refactor: after each route, `task verify` must stay green.
It also improves the site (views become testable outside the router), which is
why it is worth doing as part of this rather than duplicated in stories.

`play/*.astro` pages are identical shells around a scene; one `PlayView` with a
`scene` prop covers them.

### Fixtures

`stories/fixtures.ts` exports typed, generic objects for the collection shapes
(`projects`, `writing`) plus `Astro`-ish inputs (`pathname`, `params`). Rules:

- No real personal copy, no employer mention, no "open to work" wording.
- Values are visibly placeholder (`"Example project"`, `"Post title"`), so no
  one mistakes them for the site's content.
- Types come from `src/content.config.ts` / `src/lib/content.ts`, so a schema
  change breaks the fixture at type-check time.

### Mockup gallery

- `src/lab/storybook/MockupFrame.astro`: props `src`, `title`, `height`;
  renders an `iframe` with `loading="lazy"`, a title for screen readers and a
  caption naming the set and status.
- `scripts/gen-mockup-stories.mjs` lists tracked HTML (`git ls-files
  'mockups/**/*.html'`), and writes `src/stories/mockups.generated.stories.ts`
  with one meta per set and one named export per file. Title:
  `Mockups/<topic>/<path>`, with the set's status (shipped / superseded /
  decided) in the docs description.
- The generated file is gitignored and regenerated by `task storybook` and
  `task storybook:build`; a `--check` mode fails when it is stale.
- Set-level docs pages link each set's `README.md` and, for claude-design,
  `handoff.md`. The generated `index.html` files are excluded by the tracked
  rule; the individual boards are included.

### Scripts and tasks

| Where | Entry |
|---|---|
| `package.json` | `"storybook": "storybook dev -p 6006"`, `"storybook:build": "storybook build"`, `"storybook:mockups": "node scripts/gen-mockup-stories.mjs"` |
| `Taskfile.yml` | `storybook` (generate + dev), `storybook:build` (generate + static build), `storybook:mockups` |
| `.gitignore` | `storybook-static/`, `storybook.log`, `src/stories/mockups.generated.stories.ts` |

`storybook:build` joins `task verify` only if it measures under ~60 s;
otherwise it stays a pre-review task. The plan measures instead of guessing.

### Coverage guard

`tests/storybook-coverage.test.ts` (Vitest, no Storybook needed) asserts:

1. Every `src/components/**/*.astro` is in a story file or an explicit
   exclusion list (layouts, pages, internal helpers) with a reason.
2. Every `src/pages/**/*.astro` route has an extracted view and a view story,
   or is in the exclusion list (`404` covered by `NotFoundView`, `play/*` by
   `PlayView`).
3. Every tracked mockup HTML has an entry in the generated story file.

This keeps "everything" true as the repo grows instead of only on the day of
migration.

## Risks

| Risk | Why it bites | Mitigation |
|---|---|---|
| View extraction changes behavior | Pages mix routing, data and markup; moving the body can drop a prop or a branch | One route per slice, `task verify` after each, fixtures typed against the real schemas, diff page output before/after |
| Full-document layout in a canvas | `Base.astro` emits `html/head/body`; nesting it in Storybook's iframe is invalid | Extract `PageChrome` (skip link, `FxRuntime`, `Console`, body class) and story that; keep `Base` as the document composition |
| Mockup iframes do not resolve | `staticDirs` paths, relative links between mockup files, gitignored index files | Spike one file per set first; serve the whole `mockups/` tree so relative links work; only story tracked files |
| Archive leaks into the build | It carries superseded, invented copy ("open to work") | Clearly labelled reference stories; never imported into `src`; Storybook output stays local and gitignored |
| Node engine mismatch | Storybook 10 needs 22.19+, recent Astro 7 needs 22.23.4+; manifest says 22.12 | Bump `engines`, check `node -v` before install; mise already pins Node 22 |
| Version skew | Astro 7 uses Vite 8; the Astro framework 2.x line must match Storybook 11 | Pin exact versions, read the support matrix, commit the lockfile |
| Heavy build | ~90 mockup iframes plus every view | Lazy iframes; only the active story mounts; measure `storybook:build` before adding it to `verify` |
| Styles missing | Astro scopes component CSS; globals only exist if imported | Preview imports the real stylesheets in `Base`'s order |
| Theme drift | A copied palette list rots | Read `themes` from `src/lib/themes.ts` |
| Confidentiality | Stories or mockups could carry personal/employer content | Generic fixtures, no personal content, no deploy; any future deploy runs the confidentiality gate on the output |
| A11y noise | Views and mockups inherit violations, hiding kit ones | Kit must be free of critical/serious; view findings triaged; mockups exempt as historical |
| Dependency churn | Dozens of dev packages, audit findings, Renovate noise | Dev-only, grouped updates, `task audit:js` must stay green |

## Out of scope

- Deploying Storybook (Chromatic or a static host). If that changes, run the
  confidentiality and link gates on its output first.
- React/Vue/Svelte/Alpine integrations and stories for framework components.
- Visual regression and the Storybook test runner.
- Deleting or moving `mockups/`, or rewriting the archive into components.
- Portable stories in Vitest (a follow-up once stories exist).

## Implementation notes (2026-12-23)

Built as planned: Storybook 11.1 with `@storybook-astro/framework` 2.1, the
palette and motion toolbars over the site's own sources, stories for the
`hud/` and `fx/` kit, the root components, the scenes, the page layouts (Base
through `PageChrome`), every route as an extracted view under `src/views/`
(including `PlayView` for `play/*`), and the generated mockup gallery for all
tracked HTML in the three sets. `tests/storybook-coverage.test.ts` enforces the
coverage. `storybook:build` measured ~4 s, so it is part of `task verify`.
Storybook is not deployed and its output is gitignored.

Known limits found while doing it:

- **Props tables are skipped.** `@storybook-astro/framework` extracts docs with
  the TypeScript compiler API, which TypeScript 7 no longer exposes. Stories and
  controls work; the automatic props table does not. Fixing it means installing
  TypeScript 6 as `typescript` and keeping 7 under an alias, which is a
  repo-wide tooling decision (it would also unblock `astro check`).
- **Pre-existing gate failures** were found while verifying, not caused by this
  work: `astro check` refuses TypeScript 7; three `tests/themes.test.ts` cases
  fail on quoting in `tokens.css`/the font stylesheets; `task fonts:check`
  reports six stale stylesheets; Biome flags the local `fit()` helper in
  `src/lib/console/console.ts` as a focused test. The site build, link,
  confidentiality, token, console and mockup checks pass.

## Open questions

- Deploy the workshop as an internal review surface later, or keep it local?
- Add portable stories to `pnpm test` once kit coverage is stable?
- Delete `mockups/` after the gallery proves complete, or keep it as history?
  (Owner decision; default is keep.)
- Should `storybook:build` be part of `task verify`, or a separate pre-review
  gate? Decide by measured time.
