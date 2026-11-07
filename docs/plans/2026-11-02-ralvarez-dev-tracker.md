---
status: active
project: ralvarez-dev
date: 2026-11-02
related: []
---

# Pending items

Single list, merged from the shared-shell, workspace and Claude Design
sessions. Items are independent unless the **Needs** column says otherwise, so
they can be done in any order. Effort: S under 1 h, M a few hours, L more than
half a day. Who: **You** = owner action or decision, **Me** = the agent.

Before acting on any row, check it is still true: earlier lists assumed the
branches `feat/shared-shell` and `feat/workspace` were ahead of `main`; the
latest handoff has `main` in sync with `origin/main`, with `feat/shared-shell`
and `backup/pre-trailer-removal` left as stale local branches. Run
`git status`, `git branch -vv` and `git log --oneline -15` first.

Code deliberately unreferenced, not to be deleted: `NameAscii`, the tmux
session at `/play`, the hexagonal figure.

## P0: before deploying

| ID | Item | Who | Effort | Needs | Detail |
|---|---|---|---|---|---|
| P0-1 | Commit the uncommitted batch | Me, when asked | S | — | Five commits: status bar 28 px (ThemePicker, StatusBar, Workspace); `/lab` home and about candidates (HexFigure, lab.astro); "all three qualified for nationals" (about, console.json, site.ts); Luna sketch (memoriam-art.ts); dossier (claude-design.md §9). Conventional Commits, no AI attribution. |
| P0-2 | Browser review in motion | You | M | — | Masthead, first-visit boot, Signal, transitions (`wipe`, `tear`, `fade`, `circle`), scroll reveal, status bar, IDE without title bar, `/now` on the narrower rung, sans prose on `/about` and `/now`, explorer slide-in (✕, scrim, Esc), picker opening upward, project click-through, diagrams. Report route and symptom. No desktop browser is connected for the agent, so this is yours. |
| P0-3 | Review on a real phone | You | M | — | Two-row masthead, stacked home, key-above-value readouts, footer at 320 and 390 px, console with soft keyboard, `play` scenes, console button hiding on scroll (80 px threshold, 0.7 s rest), explorer needing JS. Dev server can run with `--host`. |
| P0-4 | Confirm diagram labels | You | S | — | ralvaskills (registry → `rsk CLI` and `rsk MCP` → skills dirs) and vtitan (perception → autonomy → "on top of it all"). ROS2 placement on top is the agent's guess. Per content rules, every label needs your confirmation. |
| P0-5 | Merge and deploy | You | S | P0-2, P0-3 | Merge to `main`, deploy, `task smoke`. |
| P0-6 | Repo public or private | You | S | — | Private today. If public, trim `docs/profile.md` (nationality, laptop details). |

## P1: build phases

| ID | Item | Who | Effort | Needs | Detail |
|---|---|---|---|---|---|
| B-1 | Colophon page `/colophon` | Me | M | — | Extract the contrast computation from `scripts/audit-contrast.mjs` into `src/lib/contrast.ts`; accessible `<table>` of ten palettes and ratios, bar width `round(v*3)`, plus route list; wire nav, explorer, sitemap, console; update `site-architecture.md`. Accept: numbers match `task tokens:audit`, holds at 320 px. Replaces the hard-coded "Building this site in Astro." line. |
| B-2 | Robotics page `/robotics` | Me | M | — | Timeline of the three competitions from `competitions` in `src/lib/site.ts`, one illustrative figure per entry (line-follower, lidar sweep, camera pillars) reusing scene and `HexFigure` primitives. Copy: "All three qualified for nationals." Add to nav, explorer, sitemap, console, architecture doc. |
| B-3 | Thesis into `/projects/uns-platform` | Me | M | B-6 | `source: private`, no `github`, no `demo`; drop `/thesis` with a redirect; update nav, explorer, sitemap, console, StatusBar, `src/lab`. Confirm `status: archived` and `category: platform` (agent guesses). Entry stays draft until the prose exists. |
| B-4 | Home and About adoption | Me | M | D-1 | Implement the `/lab` candidates the owner picks as components or variants, without replacing the tmux home or the about terminal. |
| B-5 | Unify D-6 follow-ups | Me | M | D-3 | Implement what D-7 to D-12 settle, plus T-4 (move `lab` to tokens). The key/value readouts are already unified. |
| B-6 | Case-study prose | You, then me | M | — | "The problem" and "What I wanted to learn" for uns-platform (and any other draft). Use `site-authoring`; the agent must not invent. |
| B-7 | Luna sprite | Me | S | D-2 | Iterate `lunaMark`, render on `/memorial` with a wide frame and a reduced-motion still. If animated, `profile.md` changes first (it says no animation). |
| B-8 | vtitan scene follow-ups | Me | M | — | Check camera scene on a phone and in motion; pillars bunch near the horizon. Optional: arena with a field-of-view cone, ASCII depth mode matching the bus scene. |
| B-9 | Lidar scene on `projects/klevor` | Me | M | — | `LidarScene` carries the name as its `h1`; needs a variant without the identity. Verify whether it is already merged. |
| B-10 | Explorer without JS | Me | M | — | `:target` fallback; the explorer needs JS on a phone today. |
| B-11 | Hidden `h1` on `/now` and `/projects/[slug]` | Me | S | — | Neither has a heading. Add a few lines each and a row in `ROADMAP.md`. |
| B-12 | Favicon to the hexagon | Me | S | D-4 | Regenerate `favicon.ico`, `apple-touch-icon.png`, `og.png` with `task assets:build`. |
| B-13 | Remove `SiteFooter` mentions from `docs/` | Me | S | — | `README.md` and `site-architecture.md` still cite it. |
| B-14 | Move hard-coded copy into `profile.md` and `site.ts` | You, then me | S | — | The robotics paragraph on `/about`; the "Building this site in Astro." line (may go away with B-1). Profile first, then extend the parity test. |
| B-15 | Remaining off-scale values | Me | S | — | Left on purpose: 7 px marker dots in `CaseStudy` and `ProjectTree`, effects in `fx.css` and transitions, scenes, `lab`. Delete unused `tone="accent"` in `StatusBar` once D-8 settles. |

## P1: decisions (owner)

| ID | Decision | Effort | Detail |
|---|---|---|---|
| D-1 | Home and About ideas to keep (Q3, Q4) | S | Review `/lab` sections 04 and 05. |
| D-2 | Approve the Luna sketch and frame size (Q5) | S | Or give a photo path or description for a redraw. |
| D-3 | D-7 to D-12 | M | Shared header and picker position; blue status bar only on `/projects`; what to do with `lab`; which role copy is redundant; language colours; confirm the home. D-6 is decided (sans prose, mono labels). |
| D-4 | Favicon, light palette, compact density (Q14 to Q16) | S | Canvas left light palette and compact density blank. |
| D-5 | Optional polish (Q7 to Q13) | S | Editor tabs, camera sliders, phone-explorer picker, large hex figure or 404 outline, language top rule, breakpoint 860 or 900, console `play <project>`. |
| D-6 | Is `/writing` linked while empty; what to do with "Beyond code" | S | If `about` changes, `profile.md` first. |
| D-7 | Analytics | S | None today. Cloudflare Web Analytics uses no cookies. |
| D-8 | What `updated` means and where the changelog goes | S–M | Proposal: date of the last release. Changelog: `/changelog`, inside `/writing`, or repo only; `CHANGELOG.md` needs regenerating. |
| D-9 | Which mock-up ideas to recover | S | Real-data colophon (B-1), radar instrument for klevor or vtitan, CSS-only effects, ASCII depth field, timeline feed (needs D-8), project stat cards (only with real data). |

## P1: infrastructure and hygiene

| ID | Item | Who | Effort | Needs | Detail |
|---|---|---|---|---|---|
| I-1 | Dependabot alert #1 (high), `http-cache-semantics` | Me, with your OK | S | — | Transitive from `astro`, build-time only, no patched version (GHSA-ch52-4w7c-c8xp). Recommend dismissing as "not affected". Dismissing needs your go-ahead. |
| I-2 | Dependabot PRs and branches | You decide, me to act | S | — | Close the Node 22 PR (pinned) and add a rule ignoring major versions; review `mise-action` 2→4, `checkout` 4→7, `create-pull-request` 7→8. Closing needs your order. |
| I-3 | Cloudflare secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | You | S | — | Blocks I-4. Token scope: Workers Scripts > Edit (+ Workers Routes > Edit). `CLOUDFLARE_PAGES_PROJECT` no longer needed. |
| I-4 | Deploy job that runs only if `ci` passes on `main` | Me | S | I-3 | Needs a first manual deploy. Deploy is a Worker now (`wrangler.jsonc`): first deploy on `workers.dev` with `routes` commented out, verify, then remove the domain from the Pages project, uncomment `routes`, deploy. |
| I-5 | Allow GitHub Actions to create PRs | You | S | — | Optional secrets: `SYNC_PR_TOKEN` (without it the sync PR doesn't trigger CI) and `CONFIDENTIAL_TERMS`. |
| I-6 | First `sync-projects` run and review | Me, with your order | S | I-5 | The schedule already ran with no changes. |
| I-7 | Stale local branches | You decide | S | — | `backup/pre-trailer-removal`, `feat/shared-shell`. Ask before deleting. |
| I-8 | Pin `wrangler` as a devDependency | Me | S | — | `task deploy` downloads it on every run (`wrangler deploy`). |
| I-9 | Screen reader check | You | S | — | Explorer, console modal, `play` frames, masthead, `Section` headings. |
| I-10 | Measure the Signal at full screen | You | S | — | Your machine and a phone. Headless without GPU: 30 fps at rest, 20 with pointer. Add a quality limiter (M) if real hardware is bad. |

## P2: later

| ID | Item | Who | Effort | Detail |
|---|---|---|---|---|
| L-1 | Move `klevor.ralvarez.dev` to Cloudflare Pages | You (Cloudflare, DNS, GitHub Pages), me (scripts) | S–M | Today it ships with `mkdocs gh-deploy`. After the portfolio is published. |
| L-2 | Try the five writing skills in a real interview | You and me | M | Checks whether the voice guide sounds like you. |
| L-3 | Spanish version | Me | L | Better after D-3 and B-5. |
| L-4 | `wake()` in `loop.ts` | Me | M | Postponed on purpose. |
| L-5 | Tests for `loop.ts` and `lidar-*` | Me | M | Needs Playwright as a devDependency; also enables visual regression checks. |
| L-6 | Reduce `/about` weight | Me | M | 125 KB gzip, 20 KB of that is Signal JS. Not urgent. |
| L-7 | `site-content` MCP with typed tools and validation | Me | L | Only if the skills prove it is needed. |

## Done (kept for reference)

320 px sweep across 10 palettes and 7 routes; picker above the hero on
phones; footer orphan at 320 px; console button hides on scroll; `/writing`
height as a layout rule; off-scale 7, 9, 13, 26 px on tokens; `defaultProject()`
removed; IDE title bar removed; `/now` on the `--shell` rung; sans prose on
`/about` and `/now`; key/value readouts unified on `.fx-readout` with
`--readout-key`; status bar 28 px; Javier's pixel mark; `/memorial` page;
vtitan camera scene; ralvaskills and vtitan diagrams. Some of these lived on
branches; verify they are on `main`.
