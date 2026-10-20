---
status: active
project: ralvarez.dev
date: 2026-10-06
related: []
---

# Mockup brief

A description of ralvarez.dev as it is on `feat/workspace`, written so it can be
handed to someone (or a tool) to explore new designs. It describes what exists,
what is fixed, and what is open. Personal copy always comes from `profile.md`;
anything quoted here is only there to show the shape of the content.

## 1. The idea in one paragraph

A personal site and portfolio for Ramón Álvarez, a computer engineer from
Maracaibo, Venezuela, who works as a Backend Engineer and has led teams to
national robotics competitions. The site is a **workspace**: the pages are files
in a tree, the way around is an explorer, and each file has its own personality
inside one shared frame. It is for exposure, not hiring. The tone is a developer's
own tools made presentable: terminals, editors, dashboards, schematics, nothing
corporate. Static HTML, no framework runtime, zero JavaScript where the page does
not need it, readable with scripts off.

## 2. Fixed rules (do not design around these)

- **No "open to work".** No hiring badge, no call to action to hire, no
  availability. The site exists for exposure.
- **Confidential employer work stays out.** The employer's name and role title
  appear; its work does not. The thesis idea can be explained; its source is not
  public.
- **Only real content.** No invented projects, stats, versions, testimonials or
  numbers. Diagrams and scenes say "illustrative" and show no fake telemetry.
- **Some socials are deliberately unlinked.** Only GitHub, LinkedIn and one
  email are linked.
- **Every palette passes WCAG AA** for text on the page and on raised surfaces.
  A new palette or colour must be re-checked.
- **Works without JavaScript.** Navigation, content and reading never depend on
  a script. Scripts add motion, the console and the phone explorer's slide.
- **Respects reduced motion.** Every moving thing has a still version.

## 3. The people and things on the site

Real content, by name, so mockups can use the right shapes:

- **Owner:** Ramón Álvarez. Backend Engineer at Automation Labs, remote.
  Computer engineering degree, Universidad Rafael Urdaneta, Cum Laude.
  Languages: Go, Python, JavaScript, C++.
- **Projects (public):** `ralvaskills` (Go; CLI `rsk`; AI skills registry),
  `vtitan` (Python and Go; WRO 2026 robot; YOLO on a Raspberry Pi),
  `klevor` (Python; WRO 2025 robot; Hailo-8 NPU, RPLidar).
- **Thesis (project, no repository):** `uns-platform`, a hexagonal architecture
  over NATS for industrial telemetry (OPC UA, Modbus, MQTT in; MCP, REST, gRPC
  out). Draft until the owner writes its case study.
- **Robotics:** ORC 2025 (Lightning Bolt, line followers), WRO 2025 (Steel Bot,
  Klevor), WRO 2026 (Voltimor, vTitan). Team lead and main programmer; qualified
  for nationals.
- **Facts:** hosts Minecraft servers for friends in Docker; plays on Linux
  (Heroic); Fedora, GNOME, Zed, zsh.
- **Memorial:** Javier Pérez (@kaucrow, 2005 to 2026), friend and classmate;
  Luna Margarita (2014 to 2026), the family's dog. Quiet, no motion.
- **Writing:** empty. Hidden until a post exists.

## 4. Sitemap and the frame

```
/              home: the tmux session fills the page
/now           what is in flight, one row per project
/about         terminal: whoami, bio, robotics, facts
/thesis        the thesis idea and its diagram (moves into projects when uns-platform publishes)
/projects      the full record, as cards
/projects/<x>  a case study per project, with a scene or diagram
/memorial      in memoriam, below the projects in the explorer
/writing       hidden until there is a post
/404           same frame
```

**The frame (identical on every page):**

- **Masthead**, top, 50 px, sticky: the wordmark `ralvarez.dev` (the dot in the
  accent colour) and, on phones, a "files" button. A 2 px accent gradient line
  runs across the very top.
- **Explorer**, left, 224 px, sticky, full height between masthead and status
  bar: `home`, `now`, `about`, `thesis`, `projects/` with each project nested, a
  separator, then `memorial`. At the bottom: email, GitHub, LinkedIn. Mono, small.
  The current file is in the accent colour on a raised row. Below 760 px it is a
  panel that slides in from the left over a dimmed scrim, with its own header and
  a close button.
- **Page**, the remaining area. Each page chooses its own width and look.
- **Status bar**, bottom, one line: the route as `~/ROUTE`, a few facts for the
  page (counts, branch), then the palette/type picker, `motion on/off`, the
  console hint, and the page links. On phones it wraps and leaves room for the
  console button.
- **Console button**, bottom right on touch: opens the console. It hides while
  scrolling down and returns on scroll up.

## 5. The views

### Home (`/`)

The tmux session fills the page edge to edge. Three panes and a `:` command line:

- **Pane 0, whoami:** the name in large block letters, decoded once on load, a
  slow highlight sweep, then a typed shell session (`whoami`, a tagline,
  `cat focus`, a single `role` line).
- **Pane 1, hex.core:** a rotating ASCII 3D figure, a hexagonal prism around a
  lit core joined by six ports. Labelled illustrative. A legend names adapters,
  ports, core and traffic.
- **Pane 2, projects:** the three public projects as a selectable list. Enter or
  click opens the project's own page.
- **Chrome:** a bottom line of key hints (`Tab` pane, `Ctrl-b` arrows, `j k`,
  `:` command). Commands: `help`, `projects`, `about`, `theme <name>`, `ls`,
  `clear`.
- **Phone:** the panes stack: name, then projects, then the figure.
- **Open for mockups:** a calmer, non-terminal home that still fits the frame;
  whether the session should be the first screen at all.

### Now (`/now`)

One framed panel, "In flight", with one row per project: name (accent, links to
its page), language in the language colour, status chip, the focus line in sans,
and the date at the right. No panels per project, no activity strip. On a phone
each row is name and date on the first line, focus on the second.

- **Open:** a dashboard with more life (a timeline of updates, a change log),
  once there is a real history to show.

### About (`/about`)

A terminal window with prompts `~/ralvarez.dev (main)$`. Blocks:

- `whoami`: the name as the **Signal**, a particle field of glyphs that scans in
  left to right and reacts to the pointer; role, place and languages beneath.
- `cat about.md`: the bio in sans, then email, GitHub, LinkedIn as key/value.
- `cat robotics.md`: the competitions as a list with team and entry, a closing
  sentence.
- `cat facts.md`: key/value readout.
- Numbered section labels (`01 ABOUT`), hairline dividers between blocks.

- **Open:** it still feels different from the other pages. Options to probe: a
  lighter terminal, no Signal, a different lead, a card-based version.

### Projects (`/projects`, `/projects/<x>`)

- **Index:** three equal cards in a row (stacked on phones). Each card has an
  index number, the name (large), the CLI if any, the description, tags as
  small chips, the language, a status chip and the date. Corner brackets
  converge on hover.
- **Case study:** an editor pane. A breadcrumb (`projects › active › robotics ›
  klevor.md`), then the project's metadata written as a code comment block with
  line numbers, then chips (language, status, updated), then three sections:
  The problem, Approach, What I wanted to learn. Below: a **figure** that is
  different per project, then the links.
  - `ralvaskills`: a flow diagram (registry → rsk CLI and MCP → machines).
  - `vtitan`: a camera-view scene (a course of red and green pillars with a
    detector box locking onto each) plus a layers diagram.
  - `klevor`: the lidar arena, a generated WRO-style arena swept by a lidar,
    points fading like phosphor, lock-on boxes.
  - `uns-platform`: the 3D hexagonal bus scene (3D and ASCII modes).

### Thesis (`/thesis`)

A terminal window: the thesis in three lines, then the architecture diagram: a
3D hexagonal message bus with protocol blocks on the left, a hexagonal core and
a NATS bus beneath, consumer blocks on the right, packets moving along it.
Controls: yaw, pitch, zoom, 3D / ASCII.

### Memorial (`/memorial`)

Narrow centred column, nothing else. A small uppercase heading, then each person
as: a pixel mark (Javier's is redrawn from his avatar, a bird against a night
sky; Luna's is to be designed as a sprite), the name, a link if approved, the
years, a short note. No chrome, no motion.

### Writing and 404

Writing is a sidebar layout (post list or table of contents) with an empty
state; hidden until a post exists. The 404 is a card listing the real pages.

## 6. The console

Opens with the backtick or `Ctrl+K` (a button on touch). A modal command line
over the page. Commands: `help`, `about`, `projects`, `facts`, `contact`,
`goto <page>` (also `cd`), `ls`, `theme [name]`, `route [effect]`, `speed [n]`,
`reduce [on|off]`, `play [name]` (runs a scene full-screen), `clear`, `exit`.
It completes names and refuses unknown ones politely.

## 7. Motion

- **First-visit boot:** a short boot screen listing routes, once per visitor.
- **Scroll reveal:** a 320 ms sweep the first time a block enters the view.
- **Page transitions:** `wipe`, `tear`, `fade`, or none.
- **Scenes:** Signal, tmux session, hex figure, bus, lidar arena, vtitan camera.
  Each is a pure function of time, so a still frame exists for reduced motion.
- **Rules:** nothing flashes; nothing loops faster than it reads; idle cost is
  low; motion speed is user-controlled (0.25× to 3×) and can be turned off.

## 8. Typography

Six pairings, switchable at runtime (only the active pair loads):

| Pairing | Sans | Mono |
|---|---|---|
| Inter + JetBrains Mono (default) | Inter | JetBrains Mono |
| IBM Plex | IBM Plex Sans | IBM Plex Mono |
| Space | Space Grotesk | Space Mono |
| DM + Fira | DM Sans | Fira Code |
| Outfit + JetBrains | Outfit | JetBrains Mono |
| Mono only | JetBrains Mono | JetBrains Mono |

**Roles:** mono for labels, keys, commands, status, chips and anything
machine-like; sans for sentences (bio, focus lines, case studies, notes).

**Scale:** 11 px micro (status bar, section labels, uppercase), 12 px small,
13 px meta (default UI text), 14 px ui, 16 px body, 17 px card title, 20 px lead,
display up to 60 px. Uppercase labels are letter-spaced wide (0.16 em). Display
text is tight (-0.03 em).

## 9. Shape, spacing, surfaces

- **Square.** Radius is 0 for chips, buttons and controls; only windows have a
  10 px radius. The look is a heads-up display, not rounded cards.
- **Hairlines** (1 px, `--border`) separate; shadow is almost never used.
- **Corner brackets** (eight thin strips, faint, accent on the active one) mark
  frames, panels and scenes.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 72 px, with half steps (6, 10,
  14). Content columns: 820 px (terminals) and 1100 px (everything else).
- **Dotted grid** backgrounds on panes, scanline or glow only as optional
  effects, off by default.
- **Breakpoints:** 760 px (explorer becomes a panel), 640 px (masthead and
  readouts reflow), 860 px (the session stacks).

## 10. Colour

### How colour is used

Every colour is a token; nothing is written as a raw value in a component. Each
palette defines the same set, so any design can be re-skinned by swapping tokens.

| Token | Role |
|---|---|
| `bg` | the page |
| `bg-elev`, `bg-elev2` | raised surfaces: panels, status bar, explorer, rows on hover |
| `border`, `control-border` | decorative hairlines vs. borders of controls (the second must be perceivable) |
| `fg` | main text |
| `fg-muted` | secondary text, keys, captions |
| `fg-faint` | disabled, dotted grid, decorations only (not for text that must be read) |
| `accent` | the primary: links, current page, focus, the brand dot, active states |
| `accent-2` | secondary accent: prompts, section numbers, the gradient start |
| `accent-3` | tertiary: code, highlights, walls in scenes |
| `success`, `warn`, `danger` | status: active/ok, caution, error. Also project languages (Go: accent-3, Python: warn) and signal pillars |

### The ten palettes (hex values from `tokens.css`)

| Palette | bg | bg-elev | fg | accent | accent-2 | accent-3 |
|---|---|---|---|---|---|---|
| Tokyo Night (default) | #07080f | #0c0e1a | #c0caf5 | #7aa2f7 | #bb9af7 | #7dcfff |
| Catppuccin Mocha | #11111b | #181825 | #cdd6f4 | #89b4fa | #cba6f7 | #89dceb |
| Nord | #191d24 | #2e3440 | #eceff4 | #81a1c1 | #88c0d0 | #8fbcbb |
| Dracula | #0d0f18 | #21222c | #f8f8f2 | #bd93f9 | #ff79c6 | #8be9fd |
| Gruvbox Dark | #1d2021 | #282828 | #ebdbb2 | #83a598 | #d3869b | #8ec07c |
| Monochrome | #020204 | #08080e | #e8e8f0 | #ffffff | #aaaacc | #8888dd |
| Everforest Dark | #1b1e1c | #272e33 | #d3c6aa | #7fbbb3 | #d699b6 | #83c092 |
| Blade Runner 2049 | #0a0d16 | #121729 | #e9e3d5 | #ff9b3d | #2ee6c8 | #ff5e8a |
| Synthwave | #120b26 | #1c1038 | #f0e6ff | #ff4d9d | #2ee5ff | #ffe14d |
| Cyberpunk 2077 | #05070a | #0b0f16 | #e6f0f5 | #fcee0a | #ff2a6d | #00f0ff |

Status colours per palette are in `src/styles/tokens.css` (success, warn, danger).

### Colour tips for mockups

1. **Design in tokens, not hex.** Pick roles (`accent`, `fg-muted`) and test the
   design in at least three palettes: a cool editor palette (Tokyo Night), a
   warm one (Gruvbox or Blade Runner) and a loud one (Cyberpunk).
2. **All palettes are dark.** There is no light theme. Mockups should be dark
   first; a light theme would be a new decision, not a given.
3. **Contrast.** Body text on `bg` and `bg-elev` must be at least 4.5:1;
   large text and component borders at least 3:1. `fg-faint` is decoration, so
   never put a sentence in it.
4. **Accent on accent.** The status bar and filled buttons put `bg` text on an
   `accent` fill. That works on blue and violet accents, but on Cyberpunk's
   yellow (#fcee0a) and Monochrome's white the text must stay very dark.
5. **Monochrome has no hue.** Status is told apart by lightness and by shape or
   label, not by green and red. Never rely on colour alone for a status; every
   status chip also carries a glyph (`●`) and a word.
6. **Cinematic palettes are saturated.** Use their accent for one thing per
   screen. Two neons at full strength fight each other; let one lead and keep
   the other for small marks.
7. **Scenes borrow tokens, mixed with `fg`.** Signal colours (red and green
   pillars) are `danger` and `success` mixed 70/30 with `fg` so they stay visible
   on low-saturation palettes like Nord or Monochrome.
8. **Glow is a dimmed copy of the colour**, drawn wide and faint (additive blend
   on the canvas). It should never wash out text behind it.
9. **One gradient only:** the 2 px line at the top of the page, accent to
   accent-2 to transparent. Everything else is flat.
10. **Surfaces step by lightness, not by hue:** `bg` → `bg-elev` → `bg-elev2`,
    each a small step. Resist tinting surfaces with the accent beyond ~10%.

## 11. Components worth mocking in isolation

Section label (`| 01 ABOUT` with a hairline), panel with corner brackets,
readout (key above or beside value), status chip, language chip, tag chip,
project card, row (name, language, status, focus, date), prompt line,
terminal block, breadcrumb, comment-block metadata header, flow diagram (columns
of boxes with a moving dashed trail), pixel mark (SVG from a grid), picker
(palettes with colour chips, type pairings), console modal, explorer (desktop and
slide-in), status bar.

## 12. Questions the mockups could answer

1. **Home:** does a non-terminal home beat the tmux session for a first-time
   visitor, and can it still carry the frame?
2. **About:** what makes it feel like the same site as the others?
3. **Luna:** a pixel sprite for the memorial: still or a two-frame idle; a
   companion to Javier's bird; a shared scene?
4. **vtitan:** the camera scene versus the WRO arena with a camera cone.
5. **A colophon file:** a page of real build-time numbers (contrast ratios across
   the ten palettes, bundle sizes, routes), in the spirit of the HUD prototypes.
6. **Explorer:** icons, folding projects, the phone panel's contents (add the
   picker?), keyboard behaviour.
7. **Writing:** the empty state, and what a first post looks like.
8. **A light palette,** if one is ever wanted: what survives, what breaks.
9. **Density:** a compact mode for people who like dashboards, off by default.

## 13. Sizes to mock

1440 × 900 (desktop), 768 × 1024 (tablet), 390 × 844 (phone), 320 × 640 (the
smallest supported). Always include the explorer closed and open on the two
smaller sizes, and the status bar at its wrapped height on phones.
