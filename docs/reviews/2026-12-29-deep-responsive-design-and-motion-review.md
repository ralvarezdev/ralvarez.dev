---
status: done
project: ralvarez-dev
date: 2026-12-29
related:
  - backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md
  - backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md
  - backlog/done/qxpnmv-site-typography-scale-ibm-plex-mono-700-unified-casing-monol.md
  - backlog/done/qef8wx-site-interactive-2d-3d-scene-upgrades-motion-smoothness-and.md
---

# Deep responsive, design, and motion review, 2026-12-29

**Verdict:** strong static Astro 7 architecture with zero horizontal page overflow and zero `<24px` targets across all 13 tested widths, but six active P0 bugs shipped on `main` (most critically a `tokens.css` `:root` cascade bug silently overriding 5 of 10 palettes and the `Inter` pairing, plus live `axe-core` contrast failures on `Explorer` active rows), alongside tablet `768px` layout breaks, `1366px` waypoint overlap, typography/casing drift, and high-value 2D/3D and motion-smoothness upgrades.

**Reviewed:** built `dist/` (`main` at `f9c9129`) across 13 viewport widths (`320`, `375`, `390`, `430`, `640`, `720`, `768`, `900`, `1024`, `1280`, `1366`, `1440`, `1920px`), 14 routes (`/`, `/projects`, `/projects/uns-platform`, `/projects/ralvafi`, `/projects/identity`, `/projects/klevor`, `/projects/vtitan`, `/about`, `/robotics`, `/now`, `/colophon`, `/memorial`, `/writing`, `/play/tmux`, `/404.html`), all 10 palettes, JS-off, overlays (`ThemePicker`, `Console`, mobile `Explorer`), `axe-core` WCAG 2.2 AA, and 40+ Playwright headless Chromium screenshots.

**Not checked:** physical mobile/tablet touch feel and 60 fps scroll smoothness, VoiceOver/Orca screen-reader traversal, and `https://ramonalvarez.com` apex TLS propagation.

## Findings

| Severity | Area | Finding | Backlog |
|---|---|---|---|
| Critical (P0) | Tokens / Cascade | `:root, [data-theme="monochrome"]` at line 120 overrides the 5 `[data-theme=...]` blocks declared above it (`tokyo-night`, `catppuccin-mocha`, `nord`, `dracula`, `gruvbox-dark`), and `:root, [data-font="ibm"]` at line 234 overrides `[data-font="inter"]` | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| Critical (P0) | Accessibility | `scripts/verify-visual.mjs` fails `axe-core` `color-contrast` on `/projects @ 1440px` (`.ex-count` at `3.94:1`); exact calculations across all 10 palettes show 7 failures against the active `Explorer` row background (`monochrome`, `everforest-dark`, `gruvbox-dark`, `nord`, `synthwave`) | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| High (P0) | Chrome / Brand | `.wordmark` flex gap (`8px`) splits text nodes into `ralvarez  .  dev` across every route and viewport | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| High (P0) | JS-off / SSR | `ThemePicker` hardcodes `"Tokyo Night"` as SSR trigger text while `DEFAULT_THEME` is `monochrome` | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| High (P0) | Accessibility | Un-underlined inline links rely on `--accent` vs `--fg` (`1.22:1` in Monochrome; `1.04–2.57:1` across all 10 palettes), failing WCAG 1.4.1 on `/writing`, `EngineeringDossier` competition links, secondary action links, `/memorial`, and `/colophon` routes | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| Medium (P0) | Motion | `SystemsShowcase` emits `vt-project-title-*` / `vt-project-status-*` while `ProjectGrid` and `CaseStudy` emit `proj-title-*` / `proj-status-*`, breaking Home → Case Study View Transition morphing | [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) |
| High (P1) | Responsive / Tablet | `768px` keeps the `224px` `Explorer` rail open until `760px`, causing 4 simultaneous breaks: `PlatformFlow` chops Lane 04 (`720px` switch), `ColophonView` shrinks its horizontal SVG to ~5.5px text and clips its WCAG table without the scroll hint, `ProjectGrid` collapses to 1 column, and `CaseStudy` clips its comment block | [peyrk3](../backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md) |
| High (P1) | Responsive / Desktop | `WaypointRail` enables at `1360px` and overlaps all 5 landing bands by `37px` at `1366px`; `Masthead.is-landing` (`1100px`) misaligns against `.landing .band` (`1240px`) by `+22px` (desktop) and `-15px` to `-25px` (tablet); `BusScene` clips `MQTT` at the bottom edge at `1440px` | [peyrk3](../backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md) |
| High (P1) | Responsive / Mobile | Phone masthead slices nav links (`mem`, `th`) with no edge fade; `LandingHero` pushes secondary CTAs/controls below the fold at `390×844` and `320×568`; `CaseStudy` wraps `//` comment text flush at `x=0` with ragged double-wrap; `BuildsShowcase` + `PlatformFlow` stack 11 buttons across 6 rows; `ThemePicker` clips font pairings on phones; `Explorer` drawer expands all 12 projects and focuses `home`; `StatusBar` wraps to 4 rows (`116–138px`); 163/191 targets on `/` at `390px` are `<44px` | [peyrk3](../backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md) |
| Medium (P1) | Layout / Scroll | `global.css` sets `[id] { scroll-margin-top: 24px }` behind a `50px` sticky masthead; `BuildsShowcase` (7 cards), `EngineeringDossier` `.matrix-grid` (7 groups), and `BusScene` `.groups` (3 cols) leave grid orphans; `RoboticsView` `.rb-stats` renders uneven widths on phone/tablet; workspace `Masthead` leaves most of its desktop width empty | [peyrk3](../backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md) |
| High (P1) | Typography | `297/475` visible text nodes on `/` (`1440px`) render at `11px` (plus `9px` `.pd-mkind-badge` on mobile); 15 distinct computed font sizes on `/`; `IBM Plex Mono` lacks weight `700` (causing faux-bold); `PlatformFlow` and `ColophonView` summaries exceed `120ch` | [qxpnmv](../backlog/done/qxpnmv-site-typography-scale-ibm-plex-mono-700-unified-casing-monol.md) |
| Medium (P1) | Casing & Brand | Four competing casing conventions appear side by side across `StatusBar`, `BusScene`, `LandingHero`, `RoboticsView`, kickers, and `Leer en español`; `LandingFooter` still uses `HexFigure` instead of Monolith RA and drops the native disclosure marker on `<summary>`; `CaseStudy` hides `<h1>` as `.sr-only`; `ProjectGrid` wraps dates awkwardly on multi-language cards; `EngineeringDossier` creates harsh white-box border density in Monochrome; `NameSignal` compact mode centers instead of left-aligning; `TmuxSession` labels all 12 entries `public`; `NotFoundView` buttons fail to center; `RoboticsView` `wro-2025` rays cross `Pi 5` | [qxpnmv](../backlog/done/qxpnmv-site-typography-scale-ibm-plex-mono-700-unified-casing-monol.md) |
| Medium (P2) | Motion & 2D/3D | `FxRuntime` calls `getBoundingClientRect()` synchronously on every `pointermove`; `html` `240ms` color transition fights the `620ms` View Transition theme wipe; `NameSignal` allocates ~140 sprite canvases and renders 60 fps while idle; `LidarScene` uses CPU-bound `filter: blur(2px)`; `LandingFooter`, `BusScene`, `LidarScene`, `VtitanScene`, `wro-fe-2027`, and `ProjectDiagram` have strong low-cost interactive upgrades; Home delays `uns-platform` (`BusScene`) until act 4 and lacks an above-the-scroll identity ribbon | [qef8wx](../backlog/done/qef8wx-site-interactive-2d-3d-scene-upgrades-motion-smoothness-and.md) |

## Follow-ups

- [n8gfja](../backlog/done/n8gfja-site-fix-tokens-css-root-cascade-explorer-contrast-wordmark.md) — P0 hotfixes: `tokens.css` cascade, `Explorer` contrast, wordmark gap, `ThemePicker` SSR, inline link underlines, Home view-transitions
- [peyrk3](../backlog/done/peyrk3-site-unify-responsive-breakpoints-768px-tablet-layouts-1366p.md) — P1 responsiveness: breakpoints, `768px` tablet layouts, `1366px` waypoint rail, alignment, workspace masthead, mobile polish, grid orphans, `scroll-margin-top`
- [qxpnmv](../backlog/done/qxpnmv-site-typography-scale-ibm-plex-mono-700-unified-casing-monol.md) — P1 typography, IBM Plex Mono `700`, unified casing contract, visible case-study `<h1>`, and component polish
- [qef8wx](../backlog/done/qef8wx-site-interactive-2d-3d-scene-upgrades-motion-smoothness-and.md) — P2 2D/3D upgrades, motion smoothness, and reordered Home narrative flow

## Resolution & verification

All four backlog tracks (`n8gfja`, `peyrk3`, `qxpnmv`, `qef8wx`) were implemented and closed on `main` (uncommitted working tree), plus follow-up fixes caught during post-fix visual and axe verification:

- **Follow-up fixes from Phase 5 verification:**
  - `src/components/Explorer.astro`: split the `projects/` folder disclosure `<button>` from the sibling `<a>` link to eliminate `axe [nested-interactive]` across all 12 workspace routes.
  - `src/components/landing/BuildsShowcase.astro`, `PlatformFlow.astro`, `EngineeringDossier.astro`: constrained grids with `minmax(0, 1fr)` and `min-width: 0` / `max-width: 100%` to remove mobile horizontal overflow at `390px` and `320px`.
  - `src/layouts/Base.astro`: removed the extra `ibm-plex-sans-latin-700-normal.woff2` preload (keeping IBM Plex Mono `700` in `@font-face`), keeping `/` preloaded fonts at `36.4 KB`.
  - `src/components/Masthead.astro`: switched `.masthead` to solid `background: var(--bg)` (removing `backdrop-filter` and `.masthead::after`), fixing both the mobile `ThemePicker` `position: fixed` clip and scrolled-text bleed-through.
  - `src/components/landing/SystemsShowcase.astro`, `BuildsShowcase.astro`, `EngineeringDossier.astro`, and `src/components/scenes/NameSignal.astro`: added explicit `margin-left: 0.3em` on inline-flex arrow pseudo-elements and increased mobile hero `padding-bottom` to `38px` so corner brackets clear the control row.
- **Gates:**
  - `pnpm lint:fix && task verify` — exited `0` across all 12 checks (`lint`, `check`, `fonts:check`, `content:lint`, `test`, `build`, `storybook:mockups`, `storybook:build`, `links:check`, `confidential:check`, `tokens:audit`, `console:verify`).
  - `scripts/verify-visual.mjs` (Playwright `chrome-headless-shell`) — exited `0`: `14 routes x 4 viewports + 7 JS-off + axe-core WCAG 2.2 AA passed` (including 10 unique palettes, `inter` font override, active `Explorer` contrast across 6 key palettes, and JS-off `ThemePicker` label `"Monochrome"`).
  - `scripts/report-size.mjs` — `/` is `121.9 KB` gzip total (`31.9` HTML, `29.8` JS, `23.8` CSS, `36.4` fonts), `+2.8 KB` over the `119.1 KB` baseline.
  - `rbg check` — `docs/backlog: ok` (all 4 review items in `docs/backlog/done/`).
- **Still needs live device checks:** physical 60 fps scroll/touch feel, VoiceOver/Orca screen-reader traversal, `https://ramonalvarez.com` apex TLS propagation, real `16px` browser tab favicon crispness, mobile `PlatformFlow` tap/pin feel, and clearing `localStorage` (`theme`/`font`) in existing browsers.
