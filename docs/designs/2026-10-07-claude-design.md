---
status: active
project: ralvarez.dev
date: 2026-10-07
related: []
---

# Claude Design canvas — spec, adoption and verification

The full record of the Claude Design mockups for the workspace redesign: what
the canvas specifies, what the build does with each piece, and how every claim
here was checked. Read it as a **reference and status report**, not a source of
truth — for personal content `profile.md` wins, for visual direction
`concept.md`, and for routes and the data model `site-architecture.md`. Where
this file and those disagree, they win.

- **Canvas:** `../mockups/claude-design/2026-10-07/` — `handoff.md` (the binding
  brief) plus 28 files under `assets/canvas/` (27 `.dc.html` boards and
  `canvas.json`). Unpacked from the original `ralvarez-dev-mockups.zip`.
- **Board of record for tokens:** `assets/canvas/Workspace.dc.html` holds the ten
  `[data-pal]` blocks the canvas treats as the token source.
- **Written:** 2026-10-07, against commit `95c43eb` plus the uncommitted console
  and brand-mark changes described in §10.
- **Verification:** every status below is reproducible with the commands in §11.

---

## 1. The idea and its fixed rules

A personal site styled as a **workspace**: pages are files in a tree, an explorer
navigates them, one shared frame wraps every page, and each page keeps its own
metaphor inside it. Static HTML, no framework runtime, readable with scripts off.
It exists for **exposure, not hiring**.

The handoff (§2) fixed eleven rules. The build honours all of them: no hiring
language, confidential employer work absent, only real content, three external
links, AA contrast on every palette, works without JS, respects reduced motion,
no light theme, surfaces step by lightness, one gradient only (the 2px masthead
line), and scene colours mixed 70/30 with `fg`.

---

## 2. The frame

| Part | Canvas spec | Build | Status |
|---|---|---|---|
| Masthead | 50px sticky, 2px accent→accent-2→transparent top line, wordmark with hexagon mark | `src/components/Masthead.astro`; `--mast-h: 50px`; gradient present; hexagon mark added (§10) | ✅ |
| Explorer | 224px sticky mono tree; icons, folder caret, indents, separators; external links at the bottom; slide-in below 760px | `src/components/Explorer.astro`; `--explorer-w: 224px`; slide-over <760px | ✅ |
| Phone “files” button | 44px toggle | `Masthead` `.files` (shown ≤760px) | ✅ |
| Page width | 820px terminal / 1100px else | `--shell-narrow: 820px`, `--shell: 1100px` in `global.css` | ✅ |
| Status bar | 28px; accent route block, theme, motion, console hint, links | `src/components/hud/StatusBar.astro`; **height is 38px** (`--status-h`) | ⚠️ height differs |
| Console launcher | floating `>_` on touch | `src/components/Console.astro` `.fxc-launch` | ✅ |
| Editor tabs | 36px strip, closable, Home fixed | not built globally; IDE tabs exist only inside `/projects` | ❌ deferred |
| Breakpoints | 860 / 760 / 640 | 900 / 760 / 640 (+ scene-internal) | ⚠️ 900 not 860 |
| Mock sizes | 1440 / 768 / 390 / 320 | verified at 390; no device testing | ⚠️ |

---

## 3. Tokens, type and shape

### Colour roles (14)

`--bg --bg-elev --bg-elev2 --border --control-border --fg --fg-muted --fg-faint
--accent --accent-2 --accent-3 --success --warn --danger`. Exactly the canvas
set, defined per palette in `src/styles/tokens.css`. `--control-border` is the
perceivable boundary (mockup raised it to `#5f6a96` for 3:1); `fg-faint` is
decoration only. ✅

### The ten palettes

Verified from `src/lib/themes.ts` / `tokens.css`:

| Group | ids |
|---|---|
| Editor (7) | `tokyo-night` (default) `catppuccin-mocha` `nord` `dracula` `gruvbox-dark` `monochrome` `everforest-dark` |
| Cinematic (3) | `blade-runner` `synthwave` `cyberpunk-2077` |

The canvas's Nord and Everforest corrections (muted/control/elev2) were carried
in; five tokens were additionally substituted in the build to clear AA. ✅

### Type

Scale 11/12/13/14/16/17/20 + display; uppercase labels mono 11px, `+0.16em`;
display `−0.03em`; the repeated pattern is `.t-label`. Six pairings, verified
from `src/lib/fonts.ts`: `inter` (default), `ibm`, `space`, `dm`, `outfit`,
`mono`. The build **self-hosts** them (`@fontsource`, latin woff2) rather than
using the mockup's Google Fonts — an intentional improvement. ✅

### Shape and spacing

Controls radius 0, windows radius 10px, 1px hairlines, eight-strip corner
brackets, dotted-grid backgrounds, spacing scale 4–72. All present
(`global.css` `--r-*`, `--s-*`; `fx.css` bracket gradients). ✅

---

## 4. Components

Mockup component → current equivalent. “Partial” means the concept exists but
not in the exact mocked form.

| # | Canvas component | Build equivalent | Status |
|---|---|---|---|
| 1 | Masthead | `Masthead.astro` | ✅ |
| 2 | Explorer | `Explorer.astro` | ✅ |
| 3 | Phone files button | `Masthead` `.files` | ✅ |
| 4 | Phone explorer panel | `Explorer` slide-over | ✅ |
| 5 | Page columns | `--shell-narrow` / `--shell` | ✅ |
| 6 | Tab strip | IDE tabs only in `/projects` | ❌ |
| 7 | Status bar | `hud/StatusBar.astro` | ✅ |
| 8 | Console FAB | `Console.astro` | ✅ |
| 9 | Bracketed card | `hud/Frame.astro` | ✅ |
| 10 | Terminal window | `.win .fx-frame`; title bar deliberately dropped | ⚠️ partial |
| 11 | Chip | `hud/Chip.astro`, `.fx-chip` | ✅ |
| 12 | Tag | `.fx-chip` | ✅ |
| 13 | Section label | `hud/SectionLabel.astro`, `hud/Section.astro` | ✅ |
| 14 | Readout | `hud/Readout.astro` | ✅ |
| 15 | Key-value list | `Readout` | ✅ |
| 16 | Robotics row | none; `/about` uses a TerminalBlock | ❌ |
| 17 | Prompt line | `hud/Prompt.astro` | ✅ |
| 18 | Breadcrumb | `CaseStudy.astro` `.crumb` | ✅ |
| 19 | Comment metadata block | `CaseStudy.astro` | ✅ |
| 20 | Link / action button | `hud/Button.astro`, `.fx-link`, `.fx-action` | ✅ |
| 21 | List row | `/now` project rows | ✅ |
| 22 | Project row / card | `ProjectGrid.astro` | ✅ |
| 23 | Flow diagram | `FlowDiagram.astro` | ✅ |
| 24 | Pixel sprite | `PixelMark.astro` | ✅ |
| 25 | Hex figure | `hud/HexMark.astro` mark (§10); large figure only inside scenes | ⚠️ partial |
| 26 | Segmented control | `BusScene.astro` `.mode` (3d \| ascii) | ✅ |
| 27 | Range input | `BusScene.astro` `.ctl` (packets) | ✅ (not camera) |
| 28 | Palette swatch grid (phone) | `ThemePicker.astro` (in status bar, not the panel) | ⚠️ partial |
| 29 | Palette swatch popover | `ThemePicker.astro` | ✅ (presentation differs) |
| 30 | Type select | `ThemePicker.astro` | ✅ |
| 31 | Console modal | `Console.astro` | ✅ |
| 32 | Boot overlay | `src/lib/fx/boot.ts` (`.fxb`) | ✅ |
| 33 | Timeline | none | ❌ |
| 34 | Contrast table | none | ❌ |
| 35 | Scene figure | `src/components/scenes/*` | ✅ |
| 36 | Bento / Schematic / Editorial tiles | none (Home directions, not built) | ❌ |
| 37 | Not-found row | `pages/404.astro` nav | ✅ |
| 38 | Wireframe helpers | blueprint-only | — |

---

## 5. Features

### Console commands

Canvas set vs build. Verified at runtime from `COMMAND_NAMES` in
`src/lib/console/commands.ts`:

- **Build:** `help about projects facts contact ls goto cd theme route speed
  reduce play whoami neofetch cat clear exit`.
- **Delta:** the canvas's `play <project>` (run a case study's scene) is not a
  command; `play` here runs the transitions and scenes
  (`wipe tear fade circle reveal boot name lidar bus tmux`). The build adds
  `route`, `speed` and `reduce`, which the canvas did not have.

### Other features

| Feature | Canvas | Build | Status |
|---|---|---|---|
| Suggestion chips | under the console input | added §10 | ✅ |
| First-visit boot | once, replayable, skipped when reduced | `lib/fx/boot.ts` + `FxRuntime` | ✅ |
| Motion + reduced motion | `.nomo`, `prefers-reduced-motion` | `lib/fx/*`, richer (wipe/tear/fade/circle) | ✅ plus |
| Palette picker | 10 themes, persists | `ThemePicker.astro`, `lib/themes.ts`, `lib/fx/storage.ts` | ✅ |
| Type picker | 6 pairings, only active loaded | `ThemePicker.astro`, `lib/fonts.ts` | ✅ |
| Phone explorer carries the picker | yes | picker lives in the status bar instead | ⚠️ partial |
| Editor tabs | open/closable | not built | ❌ |
| Palette variants | same markup in any palette | all 10 themes | ✅ |
| Illustrative figures per project | yes | `LidarScene`, `VtitanScene`, `FlowDiagram`, `BusScene` | ✅ |
| Keyboard console shortcut | not prototyped | `` ` `` and Ctrl/Cmd+K | ✅ |
| Accessibility (44px, focus-visible, glyph+word) | required | present across the kit | ✅ |
| Colophon contrast at build | yes | not built | ❌ |

---

## 6. Pages

| Route | Canvas direction | Build | Status |
|---|---|---|---|
| `/` | Calm index (`Main`) + alternatives B/C/D | tmux session (`TmuxSession`) | ⚠️ divergence |
| `/now` | one framed panel, rows | `pages/now.astro`, `Panel` rows | ✅ |
| `/about` | lighter, card-based (Bio/Robotics/Facts) | terminal session + `NameSignal` | ⚠️ divergence |
| `/thesis` | terminal + bus + 3d/ascii + yaw/pitch/zoom | `BusScene` with 3d\|ascii, drag/keys, readouts; no camera sliders | ⚠️ partial |
| `/projects`, `/projects/[slug]` | VS Code + case study with figure | `IdeLayout`, `CaseStudy` + per-project scene | ✅ |
| `/memorial` | narrow, bird + Luna sprite | quiet page + `PixelMark` bird; Luna sprite missing | ⚠️ partial |
| `/writing` | sidebar + empty state | empty state built (no posts) | ✅ |
| `404` | shell voice + real pages | `pages/404.astro` | ✅ |
| `Colophon` | contrast table + routes | not built | ❌ |
| `Robotics` (proposed) | timeline + figure per entry | not built | ❌ |

The Home baseline in the canvas is the calm index; the build kept the tmux
session (canvas open question 1, effectively answered by the build).

---

## 7. Variants on the shelf

Not gaps — options the canvas leaves open:

- **Home B · Bento**, **C · Schematic**, **D · Editorial** — full boards, not built.
- **Luna sprite A (still) / B (two-frame idle) / C (shared scene)** — needs a
  pick and real colours.
- **vtitan** — camera pillars built; the WRO arena with a camera cone is not.
- **Light palette** — deliberately not drawn; a new decision.
- **Compact density mode** — not drawn.

---

## 8. Known gaps (handoff §15) and status

| Canvas gap | Status in the build |
|---|---|
| tmux Home as a comparison baseline | n/a — tmux is the built Home |
| Standalone case-study pages, incl. uns-platform | case studies built; uns-platform is a private draft |
| Phone versions of Projects/case study/About/Memorial/console | partially built; not device-tested |
| Standalone console and boot boards | not built (they are behaviours, not pages) |
| Reduced-motion still for each scene | provided (`lib/fx/loop.ts` still frames) |
| Hex logo kit (favicon, share card, loading mark) | share card + favicon built; **favicon is not the hexagon** (§10 note) |
| Component states (hover/focus/empty/error), no-JS view | focus/empty/no-JS handled; error states partial |
| vtitan arena + cone; compact density; light palette | not built |

---

## 9. Decisions and open questions

### Owner decisions (2026-10-07)

1. **Home** — keep the tmux session; adopt selected ideas from the canvas home.
2. **About** — keep the terminal; adopt selected decisions from the canvas about.
3. **Status bar** — adopt the canvas height (28px). The build's bar is ~38px
   because its palette picker is a bordered control; reaching 28px needs the
   picker restyled as a text control. Open.
4. **Colophon** — build it; every value through a CSS variable.
5. **Robotics** — build the page.
6. **uns-platform** — move the thesis inside projects as a case study.
7. **Luna sprite** — a white dog. A first sketch is `lunaMark` in
   `src/lib/memoriam-art.ts`, awaiting the owner's review.
8. **Javier's bird** — no change; the art already uses his real avatar.
9. **Case-study prose** — write the real text (owner input, `site-authoring`).
10. **Memorial notes** — confirmed final.
11. **Robotics copy** — all three qualified for nationals. Applied.
12. **Illustrative figures** — keep labelled for now.

### Open questions

Grouped by the phase they gate. Canvas references are handoff sections unless a
board is named.

**Blocking (Phase 1-4 and security)**

- **Q1 · Thesis move (a or b)** — canvas §10.7 draws `/thesis`; §15 never drew the
  case study. The build has `/thesis` and a draft `uns-platform` entry. (a) move
  it into `/projects/uns-platform` and drop `/thesis` with a redirect; (b) keep
  both. Recommend (a).
- **Q2 · Status bar to 28px** — canvas §5. The build's bar is ~38px because its
  palette picker is a bordered button; reaching 28 needs the compact picker
  restyled as a text control (keeping a perceivable affordance and focus ring),
  then `--status-h: 28px`. Confirm the restyle.
- **Q3 · Home ideas to adopt** — canvas `Main` plus the project row (§8). The
  tmux session stays. Pick any of: the hex figure as a hero glyph · the
  project-row hover nudge · the 2x2 readouts row. Recommend nudge + hex.
- **Q4 · About decisions to adopt** — canvas `About`. The terminal stays. Pick
  any of: the three bracketed cards (Bio / Robotics / Facts) · the `.kv` contact
  list. Recommend the `.kv` list only.
- **Q5 · Luna art** — `lunaMark` in `src/lib/memoriam-art.ts` is a first sketch
  (44x28, side profile, not wired in). Approve the shape and frame size before it
  goes on `/memorial`.
- **Q6 · Case-study prose** — the real text for the three sections (The problem /
  Approach / What I wanted to learn), owner input, via `site-authoring`.
- **Q17 · Dependabot high vulnerability** — one high on the default branch;
  investigate and fix.

**Optional polish (adopt or leave)**

- **Q7 · Editor tab strip** — canvas §5/§8 ("prototype only"); build has IDE tabs
  only inside `/projects`. Needs JS.
- **Q8 · Camera sliders on `/thesis`** — canvas §10.7. The build already has the
  3d|ascii control, drag + keys, zoom keys, reset and readouts; only the
  yaw/pitch/zoom sliders are missing. Recommend leave.
- **Q9 · Phone explorer picker** — canvas §5/§12 Q6 puts the swatches and type
  select inside the slide-in panel; the build keeps them in the status bar.
- **Q10 · Large hex figure / 404 outline hex** — canvas `Main` and `NotFound`;
  `hud/HexMark.astro` gives the small mark only.
- **Q11 · Case-study language top rule** — canvas §10.4 (Go = accent-3, Python =
  warn); the build shows a language dot only.
- **Q12 · Breakpoint** — canvas §5 uses 860; the build uses 900 (plus 760/640).
- **Q13 · Console `play <project>`** — canvas `Workspace` runs a project's scene;
  the build's `play` runs transitions and scenes.

**New decisions the canvas left blank**

- **Q14 · Light palette** — handoff §12 Q7; explicitly not drawn.
- **Q15 · Compact density mode** — handoff §12 Q8; not drawn.

**Brand**

- **Q16 · Favicon** — the wordmark is a hexagon now; `public/favicon.svg` is
  still the bracket/block mark. Switch it and regenerate `favicon.ico`,
  `apple-touch-icon.png`, `og.png` (`task assets:build`)?

**Repo hygiene**

- **Q18 · Dependabot branches** — four open; merge or close.
- **Q19 · Stale local branches** — `backup/pre-trailer-removal`,
  `feat/shared-shell`; keep or delete.

The blockers for Phases 1-4 are **Q1-Q4** (and **Q6** when the notes exist);
**Q5** gates Phase 7 and **Q17** is security.

## 10. Adopted in the workspace-redesign follow-up

- **Console `whoami`, `neofetch`, `cat <file>`** — `src/pages/console.json.ts`
  builds the data server-side; `src/lib/console/commands.ts` renders it.
  `cat` handles `about.md`, `robotics.md`, `facts.md`, `thesis.md` and `luna`
  (years + note + link to `/memorial`), and lists its files when called bare.
- **Console suggestion chips** — `.fxc-chip` buttons rendered once from context
  (`src/lib/console/console.ts`, styled in `src/components/Console.astro`).
- **Hexagon brand mark** — `src/components/hud/HexMark.astro`, a reusable
  flat-top hexagon sized by `--hex-w` and shaped by the `--hex-clip` token,
  used in the wordmark (`Masthead.astro`).
- **`hud/TrafficLights.astro` removed** — it was the only unused component; the
  window title bar it belonged to was deliberately dropped earlier.
- **Console tests** — new assertions in `scripts/verify-console.mjs`.

**Note, not done:** the favicon (`public/favicon.svg`) is still the bracket/block
mark, not a hexagon; regenerating `favicon.ico`, `apple-touch-icon.png` and
`og.png` (`task assets:build`) is a brand decision left open.

---

## 11. Verification

Run from the repo root. Observed results on 2026-10-07:

| Command | Checks | Result |
|---|---|---|
| `task verify` | check, build, tests, links, tokens audit, confidentiality, console, content lint | **exit 0**, all passed |
| `pnpm check` | Astro/TS diagnostics | 176 files, 0 errors |
| `pnpm build` | static output | 15 pages built |
| `node --experimental-strip-types scripts/verify-console.mjs` | console command layer | 39 checks, all passed |
| `task confidential:check` | employer/link/private-term policy on the built site | 44 files, within policy |

Structural facts used above, and how they were confirmed:

- **Ten palettes** — `grep -oE "id: '[a-z0-9-]+'" src/lib/themes.ts`.
- **Six pairings** — `grep -oE "id: '[a-z0-9-]+'" src/lib/fonts.ts`.
- **Console command set** — `node --experimental-strip-types --input-type=module
  -e "import {COMMAND_NAMES} from './src/lib/console/commands.ts'; …"`.
- **Routes** — `find src/pages -name '*.astro' -o -name '*.ts'`.
- **Component inventory** — `ls src/components/hud src/components/scenes`.
- **Canvas inventory** — 28 files under
  `mockups/claude-design/2026-10-07/assets/canvas/`.

Anything not reproduced by one of these is marked “not built” or “open” above
rather than asserted.
