---
status: draft
project: ralvarez.dev
date: 2026-12-23
related: ["designs/2026-12-23-storybook-astro.md"]
---

# Plan: Storybook for the whole site

## Scope

**In:** a dev-only Storybook 11 + Storybook Astro 2.x workshop covering the
component kit, layouts, every route as an extracted view, the scenes, and every
tracked mockup HTML file (ui-proposals, archive, claude-design); the site's
themes and motion switch in the preview; a coverage guard; tasks and docs.

**Out:** deploying Storybook; framework integrations; visual regression;
deleting or rewriting `mockups/`; portable stories in Vitest (follow-up). The
design is in [Storybook for the whole site](../designs/2026-12-23-storybook-astro.md).

## Phases

1. **Toolchain** — check `node -v`, bump `engines` to `>=22.23.4`, install
   `storybook`, `@storybook/builder-vite`, `@storybook-astro/framework` and the
   docs/a11y addons with pnpm. Write `.storybook/main.ts` and `preview.ts`, add
   `.gitignore` entries, and one story for `hud/Chip`.
   Outcome: `pnpm storybook` renders Chip; `pnpm storybook:build` succeeds.

2. **Design system in the preview** — import `tokens.css`, `global.css`,
   `type.css` and the default font pairing in `Base`'s order; palette toolbar
   from `themes` in `src/lib/themes.ts`; motion toolbar using `ATTR.reduce` from
   `src/lib/fx/constants.ts`; a11y addon on. Story `hud/Button` and
   `hud/SectionLabel` in every palette.
   Outcome: no duplicated palette list, no critical/serious a11y findings.

3. **Spikes: the two risky paths** —
   a. Extract `src/views/HomeView.astro` from `src/pages/index.astro` (plain-data
      props, no collection reads), story it fullscreen, and diff the built page
      before/after.
   b. Serve `mockups/` via `staticDirs`, write `MockupFrame.astro` and story one
      tracked file from each set (`ui-proposals`, `archive`, `claude-design`).
   Outcome: both prove out; if either cannot, stop and re-plan the affected
   workstream before doing the breadth work.

4. **Kit and layouts** — story every presentational component in `hud/`, `fx/`
   and the root of `components/`; extract `PageChrome` from `Base.astro` and
   story it; story the page-level layouts (`WritingLayout`, `IdeLayout`,
   `CaseStudy`, `Workspace`, `Explorer`) with representative slot content.
   Outcome: kit and layouts complete, `argTypes` documented.

5. **Views, route by route** — extract and story each remaining route:
   `about`, `now`, `projects` index, `projects/[slug]`, `writing` index,
   `writing/[slug]`, `thesis`, `memorial`, `404`, and one `PlayView` for
   `play/*`. Run `task verify` after every route. Fixtures come from
   `stories/fixtures.ts`.
   Outcome: every route has a view story and the site behaves exactly as before.

6. **Scenes** — stories for `scenes/*` with fixed props and reduced motion;
   record which ones need play functions.
   Outcome: every scene renders or has a documented reason it cannot.

7. **Mockup gallery** — write `scripts/gen-mockup-stories.mjs` over tracked HTML,
   generate one export per file, add set-level docs pages linking each
   `README.md` (and `handoff.md` for claude-design), label the archive
   reference-only, and add a `--check` mode.
   Outcome: all tracked mockups reachable in the sidebar, archive clearly
   marked.

8. **Guards, docs and the gate** — add `tests/storybook-coverage.test.ts`,
   `Taskfile.yml` tasks (`storybook`, `storybook:build`, `storybook:mockups`),
   Biome overrides if needed, `AGENTS.md` commands, the `docs/README.md` index
   and a `CHANGELOG.md` line. Measure `storybook:build`; add it to `task verify`
   only under ~60 s.
   Outcome: `task verify` green, `dist/` free of story content, audit unchanged.

9. **Optional: portable stories** — wire Storybook's Vitest integration for the
   kit stories.
   Outcome: a documented go/no-go, not a requirement.

## Exit criteria

- [ ] `pnpm storybook` serves the workshop with HMR.
- [ ] `pnpm storybook:build` writes `storybook-static/` with zero errors; it is gitignored.
- [ ] Every presentational component under `src/components/` has a story or a documented exclusion.
- [ ] Every layout has a story, with `Base` covered through `PageChrome`.
- [ ] Every route in `src/pages/` is served by an extracted view with a story (`play/*` via `PlayView`).
- [ ] Every tracked mockup HTML file is reachable in the generated gallery, including the archive, which is labelled reference-only.
- [ ] The palette toolbar covers all 10 themes from `src/lib/themes.ts`.
- [ ] The a11y addon reports no critical or serious violations for the kit; view findings are triaged.
- [ ] Stories use only generic fixtures: no personal, employer or invented site copy.
- [ ] `task verify` passes and `dist/` contains no story code.
- [ ] The coverage test fails if a new component, route or mockup is added without a story.
- [ ] `engines.node` reflects the real minimum; `pnpm audit` has no new high-severity finding.
- [ ] `AGENTS.md` documents the new commands.
