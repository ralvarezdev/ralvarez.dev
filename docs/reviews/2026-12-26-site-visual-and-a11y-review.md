---
status: done
project: ralvarez-dev
date: 2026-12-26
related:
  - backlog/done/6vtqzr-site-render-static-html-fallback-in-tmuxsession-for-js-off-a.md
  - backlog/done/zsv30y-site-redesign-themepicker-popover-as-two-columns-so-all-font.md
  - backlog/done/3sfy0s-site-fix-vtitanscene-pillar-label-overlap-and-flowdiagram-mi.md
  - backlog/done/q62p2m-site-fix-mobile-layout-issues-pane-order-320px-cmd-bar-fab-o.md
  - backlog/done/fhsb1j-site-balance-busscene-nodes-grid-across-desktop-and-tablet-b.md
  - backlog/pending/napsas-site-polish-404-grid-tall-page-explorer-rail-and-28px-status.md
  - backlog/done/ag97ex-site-skip-link-and-24-px-targets.md
  - backlog/pending/q3qbk5-update-the-profile-the-degree-was-issued-on-2026-12-05.md
  - backlog/pending/hcs2mx-site-fix-axe-violations-nested-interactive-region-target-siz.md
  - backlog/pending/6fnvcx-site-move-thesis-into-projects-uns-platform-case-study-with.md
  - backlog/pending/2bz15x-site-author-full-case-study-prose-via-site-authoring-intervi.md
  - backlog/pending/zns09w-site-build-colophon-page-with-live-wcag-contrast-table.md
  - backlog/pending/j2h2z3-site-build-robotics-page-with-competition-timeline-and-robot.md
  - backlog/pending/86bfnk-site-finalize-luna-margarita-sprite-on-memorial-and-switch-f.md
  - backlog/pending/5ecwx8-site-add-agent-and-discoverability-surfaces-llms-txt-and-cre.md
  - backlog/pending/094yhs-site-promote-playwright-visual-js-off-target-size-and-axe-ch.md
  - backlog/pending/94pstx-site-build-spanish-edition-es-after-english-content-stabiliz.md
---

# Site visual and accessibility review, 2026-12-26

**Verdict:** strong visual foundation and clean static architecture, with one critical JS-off regression on `/` plus a well-defined set of responsive, target-size, and content polish items to close before expanding pages.

**Reviewed:** built `dist/` (15 pages) using 47 Playwright headless Chromium screenshots across `1440×900`, `768×1024`, `390×844`, and `320×568`, four palettes (`tokyo-night`, `cyberpunk-2077`, `nord`, `monochrome`), interactive overlays (`ThemePicker`, `Console`, mobile `Explorer`), reduced motion, and JavaScript disabled, plus `task verify` after unblocking the four pre-existing gate failures.

**Not checked:** physical mobile device feel, live GPU 60 fps animation smoothness, screen-reader traversal (VoiceOver / Orca), Cloudflare production headers/404 behavior, and article detail pages (none published yet).

## Gate unblocking completed during review

While restoring `task verify`, the review caught a silent regression caused by Biome reformatting `src/styles/tokens.css` from single to double quotes: `scripts/audit-contrast.mjs` reported `All 0 palettes pass AA` and `src/components/ThemePicker.astro` emitted blank palette swatches. All six consumers were made quote-agnostic, `audit-contrast.mjs` now fails hard when zero palette blocks parse, `biome.json` excludes `src/styles/fonts/**`, `src/lib/console/console.ts` renamed `fit` to `fitViewport`, `src/pages/index.astro` sorted imports, and `package.json` pinned `typescript` to `^6.0.3` (restoring both `astro check` and Storybook's 49-component props manifest).

Result: `task verify` exits `0` across all 12 sub-tasks (`23` Vitest files / `247` tests, `183` Storybook stories, `412` links verified, `45` files within confidentiality policy, `10/10` palettes passing AA).

## Findings

| Severity | Area | Finding | Backlog |
|---|---|---|---|
| Critical | JS-off / Home | `// 0 WHOAMI` and `// 1 HEX.CORE` render blank with JS disabled (`TmuxSession.astro` keeps identity only in `.sr` nodes); `?freeze=2.5` captures `$ who` mid-type | [6vtqzr](../backlog/done/6vtqzr-site-render-static-html-fallback-in-tmuxsession-for-js-off-a.md) |
| High | Accessibility | `<24px` interactive targets across `StatusBar` (`"now"` `23.1×24`), `/projects` (`22px`), `/about` (`20.8px` summary, `22px` links), `/thesis` (`23px` toggles, `16px` range), and `/writing` (`20px` links) | [ag97ex](../backlog/done/ag97ex-site-skip-link-and-24-px-targets.md) |
| High | UI / Overlays | Single-column `70vh` `ThemePicker` popover clips `Outfit + JetBrains Mono` and hides `JetBrains Mono` at `1440×900` with no scroll cue while covering the headline | [zsv30y](../backlog/done/zsv30y-site-redesign-themepicker-popover-as-two-columns-so-all-font.md) |
| High | Scenes / Layout | `VtitanScene` horizon pillar labels overlap into a stacked cluster; `FlowDiagram.astro:89` breaks `~/.config/opencode/skills` mid-word as `ski / lls` | [3sfy0s](../backlog/done/3sfy0s-site-fix-vtitanscene-pillar-label-overlap-and-flowdiagram-mi.md) |
| High | Responsive / Mobile | Tablet/mobile panes reorder `// 0 → // 2 → // 1`; `320px` Home clips `: press : and type a command, try hel`; `40×40px` `>_` FAB overlaps resting prose at `390px`/`320px`; `j k Enter` hint shows on touch; `--illustrative` and LinkedIn URL wrap awkwardly | [q62p2m](../backlog/done/q62p2m-site-fix-mobile-layout-issues-pane-order-320px-cmd-bar-fab-o.md) |
| High | Layout | `BusScene` `NODES` legend puts 6 items in column 2 vs 3 each in columns 1 and 3, creating a large empty gap at `768px` | [fhsb1j](../backlog/done/fhsb1j-site-balance-busscene-nodes-grid-across-desktop-and-tablet-b.md) |
| High | Content | `/about` bio still says "completed my computer engineering studies" after the degree was issued on `2026-12-05` | [q3qbk5](../backlog/pending/q3qbk5-update-the-profile-the-degree-was-issued-on-2026-12-05.md) |
| Medium | Testing | Automated visual, overflow, JS-off, target-size, and `axe-core` checks are not yet wired into a repeatable repo gate | [094yhs](../backlog/pending/094yhs-site-promote-playwright-visual-js-off-target-size-and-axe-ch.md), [hcs2mx](../backlog/pending/hcs2mx-site-fix-axe-violations-nested-interactive-region-target-siz.md) |
| Low | Polish | `/404` wraps 6 route buttons as 5+1 (`memorial` orphan); Explorer left rail stops at `100dvh` on tall pages; compact `ThemePicker` trigger keeps `StatusBar` above the canvas `28px` height | [napsas](../backlog/pending/napsas-site-polish-404-grid-tall-page-explorer-rail-and-28px-status.md) |

## Measured bundle and target-size telemetry

Per-route transferred size from `node scripts/report-size.mjs` (KB, gzipped):

| Route | HTML | JS | CSS | Fonts | Total |
|---|---:|---:|---:|---:|---:|
| `/thesis/` | 8.0 | 14.2 | 10.5 | 86.7 | 119.4 |
| `/play/bus/` | 4.8 | 12.4 | 14.6 | 86.7 | 118.5 |
| `/` | 7.4 | 12.3 | 11.6 | 86.7 | 118.0 |
| `/play/tmux/` | 4.7 | 10.5 | 14.6 | 86.7 | 116.5 |
| `/projects/klevor/` | 6.5 | 7.2 | 14.0 | 86.7 | 114.5 |
| `/about/` | 6.7 | 7.8 | 10.6 | 86.7 | 111.9 |
| `/projects/vtitan/` | 6.6 | 3.4 | 14.0 | 86.7 | 110.7 |
| `/play/lidar/` | 3.4 | 5.4 | 14.6 | 86.7 | 110.1 |
| `/play/name/` | 2.6 | 6.0 | 14.6 | 86.7 | 109.9 |
| `/projects/ralvaskills/` | 6.5 | 2.3 | 14.0 | 86.7 | 109.5 |
| `/projects/` | 6.7 | 2.3 | 8.3 | 86.7 | 104.0 |
| `/memorial/` | 6.5 | 2.3 | 8.3 | 86.7 | 103.8 |
| `/writing/` | 6.5 | 2.3 | 8.3 | 86.7 | 103.8 |
| `/now/` | 5.9 | 2.3 | 8.3 | 86.7 | 103.2 |
| `/404.html` | 5.4 | 2.3 | 8.3 | 86.7 | 102.6 |

Notes:
- Zero horizontal overflow (`overflowX: 0`), zero console/page/network errors, exactly one `<h1>`, and zero skipped heading levels on every captured route and viewport.
- All `10` palette swatches render (`sw=10/10`) in `ThemePicker`.
- `desktop-thesis-ascii` reported `zeroSizeCanvases: 1` because the hidden 3D `<canvas>` inside the inactive tab retained zero dimensions.

## What works

- Cohesive visual language across all 10 palettes (verified visually on Tokyo Night, Cyberpunk 2077, Nord, and Monochrome).
- Strong interactive engineering craft on `/projects/klevor` (`LidarScene`), `/about` (`NameSignal`), and `/thesis` (`BusScene` 3D and ASCII modes).
- `/about` and `/projects/ralvaskills` remain fully readable with JavaScript disabled; `/memorial` and `/writing` present honest, dignified copy.
- Lean application JS (`2.3–14.2 KB` gzipped), self-hosted fonts (`86.7 KB` shared across routes), and `412/412` internal links resolving.

## Follow-ups

Fixes and polish:
- [6vtqzr](../backlog/done/6vtqzr-site-render-static-html-fallback-in-tmuxsession-for-js-off-a.md) — `TmuxSession` JS-off & `?freeze` fallback (p0)
- [zsv30y](../backlog/done/zsv30y-site-redesign-themepicker-popover-as-two-columns-so-all-font.md) — Two-column `ThemePicker` popover (p1)
- [3sfy0s](../backlog/done/3sfy0s-site-fix-vtitanscene-pillar-label-overlap-and-flowdiagram-mi.md) — `VtitanScene` labels & `FlowDiagram` wrap (p1)
- [q62p2m](../backlog/done/q62p2m-site-fix-mobile-layout-issues-pane-order-320px-cmd-bar-fab-o.md) — Mobile pane order, `320px` bar, FAB overlap, wraps (p1)
- [fhsb1j](../backlog/done/fhsb1j-site-balance-busscene-nodes-grid-across-desktop-and-tablet-b.md) — `BusScene` `NODES` grid balance (p1)
- [ag97ex](../backlog/done/ag97ex-site-skip-link-and-24-px-targets.md) — Remaining `<24px` targets (p2)
- [q3qbk5](../backlog/pending/q3qbk5-update-the-profile-the-degree-was-issued-on-2026-12-05.md) — Degree issued `2026-12-05` profile/bio update (p2)
- [napsas](../backlog/pending/napsas-site-polish-404-grid-tall-page-explorer-rail-and-28px-status.md) — `/404` grid, Explorer rail, `28px` StatusBar (p2)

New pages, content, brand, testing, and i18n:
- [6fnvcx](../backlog/pending/6fnvcx-site-move-thesis-into-projects-uns-platform-case-study-with.md) — Move `/thesis` into `/projects/uns-platform` (p1)
- [2bz15x](../backlog/pending/2bz15x-site-author-full-case-study-prose-via-site-authoring-intervi.md) — Author full case-study prose via `site-authoring` (p1)
- [zns09w](../backlog/pending/zns09w-site-build-colophon-page-with-live-wcag-contrast-table.md) — Build `/colophon` live contrast table (p2)
- [j2h2z3](../backlog/pending/j2h2z3-site-build-robotics-page-with-competition-timeline-and-robot.md) — Build `/robotics` timeline & figures (p2)
- [86bfnk](../backlog/pending/86bfnk-site-finalize-luna-margarita-sprite-on-memorial-and-switch-f.md) — Luna sprite & hexagon favicon/OG assets (p2)
- [5ecwx8](../backlog/pending/5ecwx8-site-add-agent-and-discoverability-surfaces-llms-txt-and-cre.md) — `llms.txt` & `CreativeWork` JSON-LD (p2)
- [094yhs](../backlog/pending/094yhs-site-promote-playwright-visual-js-off-target-size-and-axe-ch.md) — Automated Playwright + `axe-core` gate (p2)
- [94pstx](../backlog/pending/94pstx-site-build-spanish-edition-es-after-english-content-stabiliz.md) — Spanish edition `/es/*` (p3)
