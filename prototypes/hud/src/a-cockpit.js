
/*
  VARIANT A — cockpit.

  The reading of cyberpunk closest to the film references: a symmetric
  instrument panel, everything framed, the eye pulled to a central scope, data
  running down both sides like a windscreen. It is the variant most likely to be
  dismissed as costume, and it is here so that can be judged rather than argued
  about.

  Three columns, fixed centre, because a cockpit is a composition about where
  the eye goes first. The centre is the contrast matrix: it is the only 13x10
  grid in the dataset, so it is the only thing that can hold the middle without
  being decoration.

  150x48 cells, which at 12px monospace is about 1080px — it fits a laptop
  without horizontal scrolling and scrolls on a phone. That width is a
  constraint, not a preference: a HUD that only works at 2560px is a
  screenshot, not an interface.

  Every panel is sized to its content, not to a round number. The first layout
  gave CONTRAST FLOOR fourteen rows for ten palettes and MARGIN twelve for five
  entries, which put six blank rows on screen inside a frame — the exact padding
  that panels.js is written to refuse, committed by the layout instead.
*/
import { Screen } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels } from '../panels.js';
import { mount, provenance } from '../runtime.js';

const W = 150, H = 48;
const s = new Screen(W, H);

/* ── header ───────────────────────────────────────────────────────────────
   A cockpit has a brow: one hard rule, identity on the left, provenance on the
   right — so the claim about the data is made before any number is read rather
   than in a footnote underneath. */
s.box(0, 0, W, 3, { style: 'heavy', role: 'hud-faint' });
s.put(2, 1, 'RALVAREZ.DEV', 'hud-a');
s.put(16, 1, '· SYSTEM READOUT', 'hud-faint');
s.put(W - 47, 1, `COMMIT ${HUD.generated.commit} · ${HUD.palettes.length} PALETTES · ${HUD.summary.checks} RATIOS`, 'hud-faint');

/* ── left column: the numbers that decide whether things work ─────────────
   Five panels, each sized to its rows: 10, 5, 5, 7 and 4 entries. */
const LC = 0, LW = 44;
P_FLOORS: { panels.panelFloors(s, LC, 3, LW, 13); }
panels.panelWorst(s, LC, 16, LW, 7);
panels.panelRepo(s, LC, 23, LW, 7);
panels.panelRoutes(s, LC, 30, LW, 7);
panels.panelDiagram(s, LC, 37, LW, 7);

/* ── centre: the scope ────────────────────────────────────────────────────
   A double rule around a single braille field. The double rule is the only
   ornament in the variant and it earns its place by separating the instrument
   from the data either side of it. */
const CX = 45, CW = 60;
s.box(CX, 3, CW, 41, { style: 'double', role: 'hud-b' });
s.put(CX + 2, 4, 'CONTRAST MATRIX', 'hud-a');

/* The matrix is built in a scratch Screen so the panel's own frame can be
   stripped and the cockpit's double rule used instead. blitScreen carries the
   colour roles across; the plain blit() does not, and flattened the whole
   centre panel to a single colour the first time this was assembled. */
const inner = new Screen(CW - 4, 34);
panels.panelMatrix(inner, 0, 0, CW - 4, 34, { frame: false });
s.blitScreen(inner, CX + 2, 6);

// palette initials along the top, one per column of bars
HUD.palettes.forEach((p, i) => {
  const cx = CX + 2 + 16 + Math.floor((i * (inner.cols - 18)) / HUD.palettes.length);
  s.put(cx, 5, p.name[0].toUpperCase(), p.group === 'cinematic' ? 'hud-c' : 'hud-faint');
});
/* Captions are clipped to the frame they annotate.
 *
 * They were not, and the first one ran 61 characters from column 47 to column
 * 107 — straight through the right wall of the centre frame at 104 and into the
 * right-hand column, overwriting that panel's left wall and one of its corners.
 * The grid still looked plausible; a panel had simply lost an edge. put()
 * clips at the Screen boundary, which is the wrong boundary for a caption. */
const cap = (row, text) => s.put(CX + 2, row, text.slice(0, CW - 4), 'hud-faint');
cap(41, 'rows  13 token pairs: text, inverted, graphic');
cap(42, 'cols  10 palettes left to right · full at 5x threshold');

/* ── right column ─────────────────────────────────────────────────────────
   TOKEN LUMINANCE gets 18 rows because it has 14 tokens plus a caption; the
   other two are sized to their content. */
panels.panelTokens(s, 105, 3, 45, 18);
panels.panelBurst(s, 105, 21, 45, 11);
panels.panelSkills(s, 105, 32, 45, 10);
panels.provenanceLine(s, 107, 43, 43);

/* ── footer ───────────────────────────────────────────────────────────────*/
s.box(0, 44, W, 4, { style: 'heavy', role: 'hud-faint' });
s.put(2, 45, 'LOG', 'hud-warn');
s.put(7, 45, (HUD.history.recent[0] ?? '').slice(0, W - 9), 'hud-dim');
s.put(2, 46, `ROUTES ${HUD.repo.routes.length} · SRC ${HUD.repo.srcFiles} files · ${(HUD.repo.srcBytes / 1024).toFixed(0)} kB · SKILLS ${HUD.skills.total} · DIAGRAM ${HUD.diagram?.pathCells ?? 0} path cells · WORST ${HUD.summary.worst[0].ratio}:1`, 'hud-faint');

mount({
  title: 'HUD A · cockpit',
  sub: 'symmetric instrument panel · braille contrast matrix at centre',
  screen: s,
  note: `${provenance()}
  <p>
    <span class="lab">TEST</span> Press <b>effects</b> in the bottom bar, then
    press it again. Scanlines, a vignette, a phosphor glow and a sweep line
    appear and disappear, and not one cell of the grid moves — because none of
    it is load-bearing. That is the experiment this directory exists to run.
    The effects are a handful of CSS declarations that would work just as well
    over a page of plain English. The centre panel is 2,040 individually
    addressed braille dots built from 130 measured contrast ratios, and it is
    the only thing here that could not be replaced by a paragraph.
  </p>
  <p>
    <span class="lab">READ</span> The centre panel plots each contrast pair as a
    bar whose height is the ratio <em>as a multiple of that pair's own
    threshold</em>, full at 5×. It is not an absolute scale, and deliberately
    so: every ratio in this repository falls between 5.57:1 and 18:1, which on
    an absolute scale is 56% to 95% of the 21:1 maximum — the whole dataset
    would render as one bright mass with no internal structure. As a multiple
    of the line each pair has to clear, the nearest pair
    (<code>accent-2/bg</code> at 5.57:1 against 4.5:1, so 1.24×) draws about a
    quarter of a cell and the comfortable ones draw most of one. The quantity
    on screen is headroom, which is the thing that decides whether a token is
    usable.
  </p>
  <p>
    <span class="lab">BARS</span> In <b>TOKEN LUMINANCE</b> every bar has a
    minimum height of one cell. <code>--bg</code>, <code>--bg-elev</code>,
    <code>--bg-elev2</code> and <code>--border</code> have a relative luminance
    near zero, correctly, and without a floor they rendered as four blank rows
    that read as missing data rather than as very dark colours. The caption
    under the panel says what the floor means so the bar is not mistaken for a
    magnitude.
  </p>`,
});
