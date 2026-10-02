
/*
  VARIANT B — panel wall.

  The argument that cyberpunk's real ingredient is density rather than neon, and
  that this site is airy, taken completely seriously. Eleven panels, four
  columns, tops aligned, bottoms ragged, one-cell gutters, no centre, no
  symmetry, no hero.

  This is the variant that tests the claim honestly. A can be dismissed as
  costume because it is composed like a film set. A wall either rewards the eye
  with a lot of real information or it does not, and there is nowhere for the
  composition to hide.

  152x42 cells, about 1100px at 12px monospace. That fits a 1280 laptop without
  horizontal scrolling; the earlier 162-column draft was 1166px of grid plus
  padding and very slightly overflowed, which is the difference between a wall
  you can see all of and a wall you have to pan.

  Every column bottom is computed from the panels above it, not chosen. The first
  draft placed DIAGRAM at row 36 with seven rows of height and then drew the
  bottom bar at row 40, so the panel ran underneath it and left three stray
  vertical rules in the log line. Screen.set() cannot catch that — both writes
  are in bounds, they just collide. It is the one class of layout error the
  primitive layer genuinely cannot see, and it is why the row arithmetic below
  is spelled out rather than accumulated in a loop.
*/
import { Screen } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels } from '../panels.js';
import { mount, provenance } from '../runtime.js';

const W = 152, H = 42;
const s = new Screen(W, H);
const GUT = 1;
const COLW = Math.floor((W - GUT * 3) / 4);          // 37
const colX = (i) => i * (COLW + GUT);                 // 0, 38, 76, 114
const TOP = 3;

/* Panel heights, from the rows each one actually draws. */
const H_MATRIX = 28;   // 13 pairs at 2 braille cells, + 2 border
const H_FLOORS = 13;   // 10 palettes, + 2 border, + 1 title
const H_TOKENS = 18;   // 14 tokens at 1 cell, + caption, + 2 border
const H_BURST  = 11;   // 8 spark rows, + floor, + footer, + 2 border
const H_SWATCH = 12;   // 10 palettes, + 2 border
const H_SKILLS = 10;   // 8 groups, + 2 border
const H_ROUTES = 9;    // 7 routes, + 2 border
const H_LOG    = 8;    // 6 subjects, + 2 border
const H_WORST  = 7;    // 5 entries, + 2 border
const H_REPO   = 7;    // 5 facts, + 2 border
const H_DIAG   = 7;    // 4 facts, + 2 border

/* ── header ───────────────────────────────────────────────────────────────*/
s.box(0, 0, W, 3, { style: 'light', role: 'hud-faint' });
s.put(2, 1, 'PANEL WALL', 'hud-a');
s.put(14, 1, '· eleven panels, no centre, no hero', 'hud-faint');
s.put(W - 42, 1, `${HUD.summary.checks} ratios · ${HUD.palettes.length} palettes · ${HUD.skills.total} skills`, 'hud-faint');

/* ── column 0: 28 + 1 + 7 = rows 3..38 ───────────────────────────────────*/
panels.panelMatrix(s, colX(0), TOP, COLW, H_MATRIX);
panels.panelWorst(s, colX(0), TOP + H_MATRIX + GUT, COLW, H_WORST);

/* ── column 1: 13 + 1 + 10 + 1 + 8 = rows 3..35 ──────────────────────────*/
panels.panelFloors(s, colX(1), TOP, COLW, H_FLOORS);
panels.panelSkills(s, colX(1), TOP + H_FLOORS + GUT, COLW, H_SKILLS);
panels.panelLog(s, colX(1), TOP + H_FLOORS + GUT + H_SKILLS + GUT, COLW, H_LOG);

/* ── column 2: 18 + 1 + 9 + 1 + 7 = rows 3..38 ──────────────────────────*/
panels.panelTokens(s, colX(2), TOP, COLW, H_TOKENS);
panels.panelRoutes(s, colX(2), TOP + H_TOKENS + GUT, COLW, H_ROUTES);
panels.panelRepo(s, colX(2), TOP + H_TOKENS + GUT + H_ROUTES + GUT, COLW, H_REPO);

/* ── column 3: 11 + 1 + 12 + 1 + 7 = rows 3..34, caption at 36 ───────────*/
panels.panelBurst(s, colX(3), TOP, COLW, H_BURST);
panels.panelSwatches(s, colX(3), TOP + H_BURST + GUT, COLW, H_SWATCH);
panels.panelDiagram(s, colX(3), TOP + H_BURST + GUT + H_SWATCH + GUT, COLW, H_DIAG);
panels.provenanceLine(s, colX(3) + 2, TOP + H_BURST + GUT + H_SWATCH + GUT + H_DIAG + 1, COLW - 2);

/* ── bottom bar, spanning all four columns at row 39 ──────────────────────
 * The one element that crosses columns. A wall needs a baseline or the eye has
 * no way to finish; a full-width rule with the most recent work on it gives the
 * ragged columns somewhere to resolve. It starts below the tallest column, which
 * ends at row 38. */
const logY = 39;
s.box(0, logY, W, 3, { style: 'light', role: 'hud-faint' });
s.put(2, logY + 1, 'PROJECTS', 'hud-warn');
s.put(12, logY + 1, HUD.projects.map((p) => `${p.id} (${p.lang})`).join(' · '), 'hud-dim');
s.put(W - 30, logY + 1, `WORST ${HUD.summary.worst[0].ratio}:1 · 0 FAIL`, 'hud-ok');

mount({
  title: 'HUD B · panel wall',
  sub: 'eleven panels · four columns · ragged bottoms · no effects needed',
  screen: s,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> This variant exists to test a claim rather than
    to look good. The objection to a cyberpunk treatment of this site has always
    been that neon, scanlines and glitch are cheap — a few CSS declarations that
    would sit over any page — while the thing the film references actually
    <em>is</em> density: telemetry walls, block diagrams, tiny labels, more on
    screen than the eye can take at once.
  </p>
  <p>
    If that is right, adding real density is the honest route to the register
    and it costs nothing in tone, because every panel here is a measurement this
    repository already makes about itself. If it is wrong, this page looks like a
    spreadsheet drawn in box-drawing characters with no atmosphere at all —
    which is a genuinely useful result, and the reason this variant is here
    rather than only the composed one.
  </p>
  <p>
    <span class="lab">READ</span> The four columns stop at four different heights
    on purpose: 38, 35, 38 and 34 rows. Every panel is exactly as tall as the
    rows it draws, so CONTRAST MATRIX is twenty-eight rows because it has
    thirteen pairs at two braille cells each, and MARGIN is seven because it has
    five entries. Stretching them to a common baseline would put six empty framed
    rows on screen, which is the one thing a panel must never contain.
  </p>
  <p>
    <span class="lab">SPECTRUM</span> The eleven swatch rows are all the same
    length, which looks like a bug in plain text and is not one in a browser:
    every palette declares all fourteen tokens, and the panel paints each cell
    in its own generated colour. It is the palette picker, rebuilt from
    <code>tokens.css</code> rather than retyped — the failure that let Nord and
    Monochrome ship twelve-digit hex values for a week while the contrast audit
    reported them passing.
  </p>`,
});
