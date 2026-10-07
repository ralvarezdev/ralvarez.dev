# ralvarez.dev — Design handoff

Developer brief for the `feat/workspace` redesign. Read this first, then open the canvas for the pictures.

**What this is.** A design spec, not a pixel-exact copy. The canvas boards show intent. Copy, dates and statuses on them are placeholders. The rules in this file are binding; the layouts are a blueprint you may adapt as long as the rules hold.

**Where the designs live.** The "ralvarez.dev workspace mockups" Design canvas (27 boards plus notes). Board names are listed in section 14 so you can find each one.

---

## 1. The idea in one paragraph

A personal portfolio styled as a **workspace**. Pages are files in a tree. An explorer on the left navigates them. One shared frame (masthead, explorer, status bar) wraps every page, and each page keeps its own personality inside it. It is static HTML with no framework runtime and must work with JavaScript off. It exists for **exposure, not hiring**. Nothing on it asks for a job.

Owner: Ramón Álvarez, Backend Engineer at Automation Labs (remote), Maracaibo, Venezuela.

---

## 2. Fixed rules (do not break these)

These came from the brief and were treated as non-negotiable on every board.

1. **No hiring language.** No "open to work", no availability, no hire-me button.
2. **Confidential employer work stays out.** The employer name and the role title are the only things said about the job.
3. **Only real content.** No invented projects, statistics, versions, testimonials or telemetry. Scenes that look like data are labelled "illustrative".
4. **Only three external links:** GitHub, LinkedIn and one email.
5. **Every palette passes WCAG AA** for text (see section 6).
6. **Works without JavaScript.** Navigation, reading and links all function with JS off. JS only adds the console, boot screen, tabs, palette and motion toggle.
7. **Respects reduced motion.** `prefers-reduced-motion` and the in-site motion toggle both disable animation.
8. **No light theme.** Everything is dark. A light palette would be a new decision (open question 7 in section 12).
9. **Surfaces step by lightness, not hue.** bg → bg-elev → bg-elev2.
10. **One gradient only:** the 2px accent line on the masthead.
11. **Scene colours** (illustrative figures) mix danger/success 70/30 with fg so they never use a raw alarm colour.

---

## 3. Real content facts

Use these as the source of truth. Anything not here is a placeholder.

**Education.** Computer Engineering, Universidad Rafael Urdaneta, Cum Laude.
**Languages.** Go, Python, JavaScript, C++.

**Projects**

| Name | Stack | What it is |
|---|---|---|
| ralvaskills | Go | CLI `rsk`, an AI skills registry, with MCP |
| vtitan | Python and Go | WRO 2026 robot, team Voltimor, YOLO on a Raspberry Pi |
| klevor | Python | WRO 2025 robot, team Steel Bot, Hailo-8 NPU, RPLidar |

**Thesis project: uns-platform** (draft). Hexagonal architecture over NATS. Industrial protocols come in through adapters (OPC UA, Modbus, MQTT). Consumers read through ports (MCP, REST, gRPC).

**Robotics.** ORC 2025 "Lightning Bolt" (line followers). WRO 2025 "Steel Bot" (Klevor). WRO 2026 "Voltimor" (vTitan). Ramón is team lead and main programmer. Qualified for nationals.

**Facts.** Hosts Minecraft servers for friends in Docker. Plays on Linux through Heroic. Uses Fedora, GNOME, Zed and zsh.

**Memorial.** Javier Pérez (@kaucrow, 2005–2026). Luna Margarita (2014–2026), the family's dog.

**Writing.** The page stays hidden until a first post exists.

---

## 4. Sitemap

```
home                 the index
now                  what is in flight
about                bio, robotics, facts
thesis               uns-platform
projects/
  ralvaskills
  vtitan
  klevor
robotics   (proposed)  competitions timeline
memorial             in memoriam, with Luna
writing    (hidden until a post exists)
colophon             real contrast numbers, routes
404                  "No such file." with the real pages listed
```

`robotics` is a proposal from this round, not yet in the brief's sitemap. Confirm before building it.

The explorer shows pages as files and `projects/` as a foldable folder. External links (email, GitHub, LinkedIn) sit at the bottom of the explorer with a `↗`.

---

## 5. The frame (identical on every page)

| Part | Spec |
|---|---|
| Masthead | 50px, sticky. 2px accent→accent-2→transparent gradient along the top edge (the only gradient on the site). Wordmark `ralvarez.dev` in mono 15/600 with the dot in accent, preceded by the hexagon mark. |
| Explorer | 224px wide, sticky, mono 13px. Current page has bg-elev2 and accent text. Under 760px it becomes a slide-in panel opened by a "files" button. |
| Page area | Content column is **820px** for terminal-style pages and **1100px** for everything else. |
| Status bar | 28px. Left: a solid accent block with the current path (`~/thesis`). Then branch, page status. Right: theme name, motion state, `` ` console``, quick links. |
| Console button | Floating `>_` on touch devices only (there is no keyboard shortcut there). |

**Breakpoints:** 860 (session layouts stack), 760 (explorer becomes a panel), 640 (masthead reflows).
**Sizes the canvas mocks:** 1440×900, 768×1024, 390×844, 320×640.

**Hexagon mark.** A 14×12 accent hexagon (`clip-path: polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)`) beside the wordmark. The same shape is the central figure on Home and the outline on the 404. A proper logo kit (favicon, share card, loading mark) has not been drawn yet.

---

## 6. Tokens

### 6.1 Roles

Build everything from roles, never from hex values, so a palette swap is one attribute change (`data-pal="..."` on the root).

`--bg`, `--bg-elev`, `--bg-elev2`, `--border`, `--control-border`, `--fg`, `--fg-muted`, `--fg-faint`, `--accent`, `--accent-2`, `--accent-3`, and status colours `--success`, `--warn`, `--danger`.

Usage: `fg` for text, `fg-muted` for secondary text, `fg-faint` for **decoration only** (never text). `control-border` for any border that must be seen (inputs, buttons, chips). `border` for quiet hairlines. `accent` for links, current state and primary actions. Text on an accent fill is `--bg`.

### 6.2 Default palette: Tokyo Night

| Role | Hex |
|---|---|
| bg | `#07080f` |
| bg-elev | `#0c0e1a` |
| bg-elev2 | `#131627` |
| border | `#1c2036` |
| control-border | `#5f6a96` (raised from `#414868` to reach 3:1) |
| fg | `#c0caf5` |
| fg-muted | `#9aa5ce` |
| fg-faint | `#3b4261` |
| accent / 2 / 3 | `#7aa2f7` / `#bb9af7` / `#7dcfff` |
| success / warn / danger | `#9ece6a` / `#e0af68` / `#f7768e` |

### 6.3 The other nine palettes

Hand-picked: **Gruvbox Dark**, **Cyberpunk 2077**. Derived by mixing bg/fg and then checked for contrast: Catppuccin Mocha, Nord, Dracula, Monochrome, Everforest Dark, Blade Runner 2049, Synthwave. The exact values are the `[data-pal="..."]` blocks in `Workspace.dc.html`; copy them from there.

Two were adjusted after failing contrast: **Nord** (muted `#c6c9cf`, control `#93979d`, elev2 `#2f3541`) and **Everforest** (muted `#b2a890`, control `#867f6e`).

Gruvbox and Cyberpunk define their own success/warn/danger. Others reuse the Tokyo Night status colours.

### 6.4 Contrast results (ratio against the stated surface)

| Palette | fg / bg | fg / elev | accent / bg | accent / elev | bg on accent | accent-2 / bg | accent-3 / bg |
|---|---|---|---|---|---|---|---|
| Tokyo Night | 12.4 | 11.9 | 7.9 | 7.6 | 7.9 | 8.6 | 11.7 |
| Catppuccin Mocha | 13.0 | 12.1 | 8.9 | 8.3 | 8.9 | 9.2 | 12.1 |
| Nord | 14.7 | 10.8 | 6.3 | **4.6** | 6.3 | 8.4 | 8.1 |
| Dracula | 17.9 | 14.8 | 7.9 | 6.5 | 7.9 | 8.0 | 13.8 |
| Gruvbox Dark | 12.0 | 10.7 | 6.1 | 5.5 | 6.1 | 6.0 | 7.8 |
| Monochrome | 17.0 | 16.4 | 20.7 | 20.0 | 20.7 | 9.2 | 6.5 |
| Everforest Dark | 9.9 | 8.2 | 7.7 | 6.3 | 7.7 | 7.3 | 7.9 |
| Blade Runner 2049 | 15.2 | 13.9 | 9.2 | 8.5 | 9.2 | 12.3 | 6.7 |
| Synthwave | 15.9 | 14.8 | 6.2 | 5.8 | 6.2 | 12.5 | 14.6 |
| Cyberpunk 2077 | 17.4 | 16.6 | 16.7 | 15.9 | 16.7 | 5.6 | 14.3 |

Lowest text pair is Nord accent on bg-elev at 4.6:1, still above the 4.5:1 AA line. Control borders: Tokyo 3.8, Gruvbox 4.5, Cyberpunk 4.9 against bg, all above 3:1. Muted text on bg: Tokyo 8.2, Gruvbox 7.5, Cyberpunk 9.2.

**Re-run this check whenever a token changes.** The Colophon page is meant to show these numbers live; generate them at build time so they cannot drift.

---

## 7. Type, shape and spacing

**Fonts.** Default is **Inter** (sans) plus **JetBrains Mono**. Rule: *sans carries sentences; mono carries labels, commands, paths and status.* Five other pairings were mocked (IBM Plex Sans/Mono, Space Grotesk/Space Mono, DM Sans/Fira Code, Outfit/JetBrains Mono, JetBrains Mono only). The site should load only the active pair. Google Fonts is the only external host.

**Scale.** 11 / 12 / 13 / 14 / 16 / 17 / 20, then display sizes up to 60. The editorial Home direction goes to 124.
Uppercase labels use mono 11px with +0.16em tracking. Display text uses −0.03em.

**Spacing scale.** 4, 8, 12, 16, 24, 32, 48, 72.

**Shape.**

- Controls and cards are square (radius 0).
- Windows (terminal-style panels) use a 10px radius with a 40px title bar, three hollow dots and a mono title.
- Hairlines are 1px.
- Cards carry **eight-strip corner brackets**: eight 1px linear-gradients (`--bk` colour, `--bs` length, default 12px) painted at the four corners. On hover the brackets converge toward each other.
- Dotted-grid backgrounds (`radial-gradient` 1px dots on a 22px pitch) are used on diagrams and scenes.

---

## 8. Components

All twelve are drawn on the **Blueprint 03** board. Behaviour to carry over:

- **Masthead, explorer, status bar** as in section 5.
- **Bracketed card.** Eight-strip brackets, bg-elev, 1px border. Hover converges the brackets and raises the border.
- **Terminal window.** Title bar, prompt line `~/ralvarez.dev (main)$` in accent-2, then command and output in mono.
- **Chip.** Mono 11px, 1px control-border, always glyph plus word for status (for example `● [status]`). Never colour alone.
- **Segmented control, range input, select.** Used by the Thesis 3D/ASCII toggle and the type picker. Real `<input type="range">` with `<label>`.
- **Palette swatch popover.** Ten swatches, current one marked.
- **Project row.** `01 · name · one-line description`, 44px tall, hover shifts the content 8px right and lifts the background.
- **Editor tabs** (prototype only). Closable, Home is fixed.
- **Console modal** (section 9).
- **Boot overlay** (section 9).
- **Hex figure.** Built from `clip-path` hexagons, 1px rotated spokes, 8px ports and a soft drop-shadow glow. Scales with a `transform` on phones.
- **Pixel sprite.** 16×16 grid of CSS cells (section 10.5).

Accessibility rules that apply to every component: real `<a>`, `<button>`, `<input>` with `<label>`; `aria-label` on icon-only buttons; 44px minimum touch target; `:focus-visible` ring (2px accent, 2px offset); status never by colour alone.

---

## 9. Behaviour

### Console

Opened with `` ` `` on a keyboard, or the floating `>_` button on touch. Commands in the prototype:

`help`, `ls`, `whoami`, `neofetch`, `cat luna`, `play <project>`, `goto <page>` and `cd <page>`, `about`, `projects`, `facts`, `contact`, `theme [name]`, `clear`, `exit`.

Suggestion chips sit under the input for people who do not type. The form submits through a normal `<form>` and reads the field value. Unknown input answers with the same shell tone ("command not found") and a pointer to `help`. The console is an enhancement: every page it reaches also has a plain link.

### Boot screen

Shown **on the first visit only**, then skipped. A "boot" button in the status bar replays it. Skipped entirely when motion is off.

### Motion

Page fade-in on route change, bracket convergence on card hover, project-row nudge, sprite idle frames, scene animation. A status-bar toggle and `prefers-reduced-motion` both turn all of it off (`.nomo` class on the root). Every animated scene needs a still version; **the reduced-motion stills have not been drawn yet**.

### Palette and type pickers

On desktop, a popover from the status bar. On phones, inside the slide-in explorer panel. The choice should persist per visitor (localStorage, wrapped in try/catch) and must never be required to read the site.

### Keyboard

The site needs its own key handling for the console shortcut. The design canvas format does not allow global key handlers, so this was **not prototyped**; implement and test it yourself.

---

## 10. Pages

Each page keeps the frame and adds its own signature. The **Blueprint 04** board lists shape, signature and open question for eight page recipes.

### 10.1 Home (calm index)

Chosen baseline: **not a terminal.** A hero with the name (60px), a one-line role, four readouts, a large hex figure at the right, and three project columns beneath. Fully token-driven; the same markup renders in Tokyo Night, Gruvbox and Cyberpunk. Boards: `Main`, `HomeGruvbox`, `HomeCyberpunk`, plus phone, tablet and 320px versions.

Three alternative directions were also drawn so you can pick one or mix:

| Direction | Idea |
|---|---|
| B · Bento | Asymmetric bracketed tiles, content grouped by size |
| C · Schematic | Site map drawn like the thesis architecture, with a bus line |
| D · Editorial | 124px name, three huge rows, faint outline hex |

The original tmux-session Home was **not** drawn as a baseline, so the comparison is calm index versus the brief's description only.

### 10.2 About

Lighter and card-based so it feels like the same site as Home: prompt line `~/ralvarez.dev (main)$ whoami`, the name, readouts, then three bracketed cards (Bio, Robotics, Facts). The earlier **Signal particle field was dropped** in this direction. Whether to bring it back is open.

### 10.3 Memorial

Quiet page. Javier's portrait sprite beside his name and years, Luna's sprite beside hers. Short notes: "[A short note, written by Ramón.]". Do not add anything Ramón has not written.

### 10.4 Projects and case studies

`projects/` lists three rows. Each case study has a page head (name, language chip, status chip), a short "[Written by Ramón.]" body, and **one illustrative figure**:

- klevor: a lidar arena with sweep rays
- vtitan: camera pillars (the camera-scene option)
- ralvaskills: a flow diagram

Top rule colour by language: accent-3 for Go, warn for Python. A standalone case-study board and a uns-platform case study have not been drawn.

### 10.5 Luna sprite

A 16×16 pixel dog. Three options are on `LunaStudy`: **A** still, **B** two-frame idle (tail swings), **C** shared scene with the dog on the ground and Javier's bird on a fence post. Classes `p-n/f/l/o/e/b/w/y/k/s` map to palette cells; frames are overlays on the base array. Reduced motion shows frame A.

**Placeholders to replace:** Luna's colours (tan, cream, brown) are a guess, and Javier's bird is a stand-in, not drawn from his real avatar. Get both from Ramón.

### 10.6 Robotics (proposed new page)

Timeline of the three competitions with an illustrative figure per entry. Copy says "Qualified for nationals." (an earlier line that read as "each entry qualified" was corrected because it overclaimed). Needs a new explorer entry if accepted.

### 10.7 Thesis

Terminal window titled `thesis` with `draft` and `illustrative` chips. Diagram: adapters in (OPC UA, Modbus, MQTT) → hexagonal core → ports out (MCP, REST, gRPC), with a NATS bus beneath and small packets (warn-coloured) on it. Controls under it: 3D/ASCII toggle and yaw, pitch and zoom range inputs. The ASCII mode and the 3D mode itself are described, not built.

### 10.8 Writing

Hidden from the explorer until a post exists. Boards show the empty state and the first-post layout. Author the post in plain Markdown/HTML; no CMS.

### 10.9 Colophon

A real table of the ten palettes with contrast bars, and the route list. Generate it from the token files at build time.

### 10.10 404

"No such file." in the shell voice (`cd: no such file or directory: missing`), then the six real pages as a list. A plain static `404.html`; it must not depend on JS.

---

## 11. Visitor flow

```
Visitor → Boot (first visit only) → Home
Home → Projects | About | Now | Memorial
Projects → Case study
About → Contact (email / GitHub / LinkedIn)
Console → any route (dashed path, enhancement only)
```

Known omission on the flow board: **Now → Case study** is not drawn though it is a valid path.

---

## 12. Decisions made

| # | Decision | Reason |
|---|---|---|
| 1 | Home is a calm index, not a terminal or tmux session | Legible at a glance, works on phones, fits "exposure" better than a puzzle |
| 2 | About is card-based and lighter | Must feel like the same site as Home |
| 3 | Everything is built from roles, one palette attribute swaps ten themes | Cheap to theme, easy to test contrast |
| 4 | Hexagon is the site's mark | Ties to the hexagonal thesis architecture and gives Home a figure |
| 5 | Controls are square, windows are 10px, brackets mark emphasis | One consistent shape language |
| 6 | One gradient only | Keeps the frame calm; accent does the work |
| 7 | `control-border` raised to `#5f6a96` | Original failed 3:1 |
| 8 | Nord and Everforest tokens adjusted | They failed contrast as first derived |
| 9 | Status is always glyph plus word | Colour-blind safe |
| 10 | Console is an enhancement, not the only route | No-JS and touch users need plain links |
| 11 | Boot screen on first visit only | Delight once, never a toll |
| 12 | Sans for sentences, mono for machine text | Readability with the workspace feel |
| 13 | Robotics page proposed | Three competitions deserve more than a project card |
| 14 | Scenes labelled "illustrative" | Rule 3: no fake telemetry |
| 15 | Four Home directions kept on the canvas | Choice still open |

### Open questions (from the brief, with where the canvas stands)

1. **Home: calm index or tmux session?** Calm index drawn plus three alternatives. Needs a pick.
2. **Does About feel like the same site?** Lighter version drawn; confirm.
3. **Luna sprite:** options A, B, C drawn. Pick one and supply real colours.
4. **vtitan scene:** camera pillars drawn. The WRO arena with a camera cone is not drawn.
5. **Colophon page:** drawn; confirm it should exist.
6. **Explorer:** icons, folding and the phone panel contents are drawn. Confirm the contents of the phone panel (currently files, ten swatches, type select).
7. **Light palette:** not drawn, deliberately. A new decision.
8. **Compact density mode:** not drawn.
9. **Writing empty state and first post:** drawn; confirm the empty state wording.

---

## 13. Placeholders and what to replace them with

| Placeholder | Replace with |
|---|---|
| `[status]`, `[date]` | Real status values and dates from Ramón |
| `[email]`, `[handle]`, `[profile]` | The real address and the GitHub and LinkedIn URLs |
| "[A short note, written by Ramón.]" | Ramón's text on the Memorial page |
| "[Written by Ramón.]" | Case-study text |
| Bio copy on Home and About | Copy from `profile.md` (the mock assembled it from the brief's facts) |
| Luna's colours, Javier's bird | Real references from Ramón |
| Illustrative figures | Keep labelled "illustrative" or replace with real captures |

---

## 14. Canvas map

Row positions are the board's `y` on the canvas.

| Row | Boards |
|---|---|
| Blueprint (top) | `BpFrame` · `BpTokens` · `BpComponents` · `BpPages` · `BpRules` (rules and roadmap) |
| Home | `Main` (1440×900) · `HomePhone` and `HomePhoneFiles` (390×844) |
| About and Memorial | `About` · `Memorial` |
| Luna | `LunaStudy` (options A, B, C) |
| Palettes | `HomeGruvbox` · `HomeCyberpunk` |
| Other sizes | `HomeTablet` (768×1024) · `HomeSmall` (320×640) |
| Writing | `Writing` · `WritingPost` |
| Colophon | `Colophon` |
| Prototype | `Workspace` (clickable: routes, tabs, console, palettes, boot, motion toggle) |
| Flow | `UserFlow` |
| Home directions | `HomeBento` · `HomeSchematic` · `HomeEditorial` |
| Robotics | `Robotics` |
| Thesis, 404, type | `Thesis` · `NotFound` · `TypePairings` |

**Start with** `BpFrame`, `BpTokens` and `BpRules`, then `Workspace` to feel the behaviour.

---

## 15. Known gaps (not drawn)

- The original tmux Home as a comparison baseline
- Standalone case-study pages, including uns-platform
- Phone versions of Projects, case study, About, Memorial and the console
- Standalone console and boot-screen boards
- Reduced-motion stills for each animated scene
- Hex logo kit: favicon, share card, loading mark
- Component states: hover, focus, empty, error; and a no-JS reading view
- vtitan arena with a camera cone; compact density mode; a light palette
- Hex logo and editor tabs on every frame board (they appear only on `Workspace` and some pages)
- The Now → Case study arrow on the flow board

---

## 16. Suggested build order

1. **Tokens.** Ten `[data-pal]` blocks, type pairs, spacing and shape as CSS custom properties. Add the contrast script to CI.
2. **Frame.** Masthead, explorer (static links first), status bar. Verify it works with JS off and at all four widths.
3. **Home** in the chosen direction, then About and Memorial.
4. **Projects and case studies**, with the illustrative figures as inline SVG or CSS.
5. **Thesis, Robotics (if accepted), Writing (hidden), Colophon, 404.**
6. **Enhancements last:** palette and type pickers with persistence, console, boot screen, motion toggle, editor tabs if kept.
7. **Pass:** reduced motion, keyboard focus order, 44px targets, and a screen-reader read of each page.

**Definition of done for any page:** it reads correctly with JS off, passes AA in all ten palettes, holds at 320px, shows no unlabelled invented data, and contains nothing that violates the fixed rules in section 2.
