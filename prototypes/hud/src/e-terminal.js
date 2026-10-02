
/*
  VARIANT E — terminal. The control.

  Everything the other four variants use, removed:
    · no effects, and the toggle is not even offered
    · no braille — the highest-resolution technique in the set, gone
    · no heavy box-drawing — light frames only
    · no motion of any kind
    · no colour beyond the semantic roles, which every variant has
    · no swatches, no matrix, no scope

  What is left is a monospace grid, some box-drawing characters that a terminal
  has rendered since 1963, some block characters for bars, and the same
  measurements.

  This exists to make a question answerable rather than arguable. If A through D
  are carrying the cyberpunk register, E should look like a competent terminal
  report and nothing more. If E looks about as good as they do, then the
  register was never in the effects, the braille or the frames — it was in the
  density and the fact that the numbers are real, and a much cheaper treatment
  would have done the same job.

  Both answers are useful. Only one of them is a reason to build the expensive
  version, which is the point of building the cheap one first.
*/
import { Screen } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels, setFrameStyle } from '../panels.js';
import { mount, provenance } from '../runtime.js';

const W = 108, H = 52;
const s = new Screen(W, H);
const GUT = 2;       // horizontal gutter between halves
const VGUT = 1;      // vertical gutter between stacked panels

const HALF = Math.floor((W - GUT) / 2);      // 53, with a 2-column gutter
const RIGHT = HALF + GUT;

/* ── header ───────────────────────────────────────────────────────────────
 * Plain, and it says what this file is in the first line, because a reader
 * arriving here from the other four needs to know they are looking at a
 * control and not at a broken page. */
s.box(0, 0, W, 3, { style: 'light', role: 'hud-faint' });
s.put(2, 1, 'TERMINAL', 'hud-fg');
s.put(11, 1, '· control: no effects, no braille, no heavy frames, no motion', 'hud-faint');
s.put(W - 26, 1, `commit ${HUD.generated.commit}`, 'hud-faint');

/* ── left column ────────────────────────────────────────────────────────
 * 13 + 1 + 11 + 1 + 10 + 1 + 7 = 43 rows from row 3, so 3..45 — one past the
 * bottom. The arithmetic is written out because getting it wrong throws from
 * Screen.set rather than failing visibly, and because a control that does not
 * fit is not a control. */
/* One line, and the page means it. Every panel defaulted to heavy frames, so
 * the variant whose entire premise is "no heavy frames" was drawing eleven of
 * them and the control was not a control. */
setFrameStyle('light');

const TOP = 3;
const H_FLOORS = 13, H_BURST = 11, H_SKILLS = 10, H_ROUTES = 9;
panels.panelFloors(s, 0, TOP, HALF, H_FLOORS);
panels.panelBurst(s, 0, TOP + H_FLOORS + VGUT, HALF, H_BURST);
panels.panelSkills(s, 0, TOP + H_FLOORS + VGUT + H_BURST + VGUT, HALF, H_SKILLS);
panels.panelRoutes(s, 0, TOP + H_FLOORS + VGUT + H_BURST + VGUT + H_SKILLS + VGUT, HALF, H_ROUTES);

/* ── right column ───────────────────────────────────────────────────────*/
panels.panelWorst(s, RIGHT, TOP, HALF, 7);
panels.panelRepo(s, RIGHT, TOP + 7 + VGUT, HALF, 7);
panels.panelLog(s, RIGHT, TOP + 7 + VGUT + 7 + VGUT, HALF, 8);
panels.panelDiagram(s, RIGHT, TOP + 7 + VGUT + 7 + VGUT + 8 + VGUT, HALF, 7);
panels.provenanceLine(s, RIGHT + 2, TOP + 7 + VGUT + 7 + VGUT + 8 + VGUT + 7, HALF - 2);

/* The left column is 13 + 11 + 10 + 9 = 43 rows of panels with three
 * single-row gutters, from row 3, so it ends at 45 — and the footer needs three
 * more. 3 + 46 = 49, so the footer occupies 49..51 and H is 52.
 * Screen.set threw on row 40 with a message naming no panel at all, which is
 * the failure mode of doing this arithmetic at the call site instead of above it.
 *
 * The number is written out rather than accumulated because the gutter is a
 * one-column gap (VGUT, since GUT counts the space a two-column layout needs
 * between halves and the vertical gap is one row), and that off-by-one is the
 * whole reason the sum was wrong the first time. */
const leftRows = H_FLOORS + H_BURST + H_SKILLS + H_ROUTES + VGUT * 3;
const bottom = TOP + leftRows;
s.box(0, bottom, W, 3, { style: 'light', role: 'hud-faint' });
s.put(2, bottom + 1, 'OMITTED ON PURPOSE', 'hud-warn');
s.put(21, bottom + 1, 'braille matrix · token luminance · palette swatches · polar scope · every effect', 'hud-faint');

mount({
  title: 'HUD E · terminal',
  sub: 'the control — same data, none of the technique',
  screen: s,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> This is the control condition, and it is the
    most useful page in the directory. Variants A through D each add something
    on top of the same measurements: a composed grid, a wall of panels, chrome
    around prose, a rotating scope. Each of those additions is defensible on its
    own, and defensible additions are how a design accretes until nobody can say
    which part is load-bearing.
  </p>
  <p>
    So here is the same data with everything removed: no effects, no braille, no
    heavy box-drawing, no motion, no swatches, no matrix, no scope. A monospace
    grid, the box-drawing characters a terminal has rendered since 1963, block
    characters for bars, and the semantic colour roles every variant shares.
    108 columns, about 780px — the only variant here that fits a phone.
  </p>
  <p>
    <span class="lab">VERDICT</span> If this looks like a competent terminal
    report and nothing more, then A through D are carrying the register and the
    expensive parts are earning their place. If it looks about as good as they
    do, the register was never in the effects or the braille — it was in the
    density and in the numbers being real, and a far cheaper treatment would
    have done the same job. That answer is worth having before anything gets
    built, and it is the reason this file is not the last one written.
  </p>
  <p>
    <span class="lab">OMITTED</span> The footer names what was left out on
    purpose rather than letting the gaps pass unremarked: the braille matrix, the
    token luminance map, the palette swatches, the polar scope, and every effect
    in <code>hud.css</code>. Two of those five carry information the panels here
    do not — the matrix shows all 130 ratios at once and the scope shows their
    distribution against the thresholds. Neither is reproducible with bars. So
    the honest summary is not "braille is decoration"; it is that bars handle
    ranked data and braille handles data with a second dimension.
  </p>`,
});
