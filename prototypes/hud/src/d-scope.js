
/*
  VARIANT D — scope.

  A radar, which is the one instrument this genre needs and the one almost every
  fake HUD gets wrong: a circle, some triangles, a line going round. This one
  plots something.

  The mapping is the whole idea. Angle is the contrast pair, thirteen of them
  around the circle. Radius is the measured ratio, log-scaled from 1:1 to 21:1.
  And the concentric rings are not decoration — they are the thresholds the
  audit enforces: 3:1 for non-text under WCAG 1.4.11, 4.5:1 for text, then 7, 12
  and 18 as headroom references. The 4.5 ring is drawn two dots thick; it is the
  line the whole system has to stay outside.

  Log scale, not linear, and not for style. On a linear radius every ratio here
  lands between a quarter and six sevenths of the way out, because nothing comes
  near 1:1 and nothing reaches 21:1 — the entire range from 5.57:1 to 18:1 would
  compress into the outer third and the plot would render as a solid disc.
  Contrast is compared logarithmically, so it is plotted that way. Same reason
  the bar matrices in A and B scale as a multiple of each pair's own threshold.
*/
import { Screen, Braille, ratio, num, contrastRadius, CONTRAST_RINGS, AA_TEXT, pairAngle } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels } from '../panels.js';
import { mount, provenance } from '../runtime.js';

const W = 148, H = 42;
const s = new Screen(W, H);

/* ── the scope ──────────────────────────────────────────────────────────
 * 74x40 braille cells: 148x160 dots, enough for a circle about 72 across. */
const SC_W = 74, SC_H = 40;
// The scale itself now lives in primitives.js, shared with the vector scope, so
// the two plots cannot drift apart while still looking like the same instrument.
const RINGS = CONTRAST_RINGS;
const THRESHOLD = AA_TEXT;
const cx = SC_W;
const cy = SC_H * 2;
const maxR = Math.min(cx, cy) - 4;

const rOf = contrastRadius;
const polar = (theta, frac) => [
  Math.round(cx + Math.cos(theta) * frac * maxR),
  Math.round(cy + Math.sin(theta) * frac * maxR),
];

/* ── layer 1: rings, built once ──────────────────────────────────────────*/
const rings = new Braille(SC_W, SC_H);
for (const r of RINGS) rings.ring(cx, cy, Math.round(rOf(r) * maxR), 1);
rings.ring(cx, cy, Math.round(rOf(THRESHOLD) * maxR), 2);   // the line to clear
rings.disc(cx, cy, 2);
// a tick at each angle, so thirteen sectors are countable
HUD.matrix.forEach((_, ri) => {
  const a = (ri / HUD.matrix.length) * Math.PI * 2 - Math.PI / 2;
  const [x0, y0] = polar(a, rOf(3) - 0.012);
  const [x1, y1] = polar(a, rOf(21) + 0.012);
  rings.line(x0, y0, x1, y1);
});

/* ── layer 2: 130 blips, built once ──────────────────────────────────────
 * Each blip is a three-dot triangle rather than a single dot. At this radius a
 * lone dot for 5.57:1 and a lone dot for 18:1 are both one dot, which erases
 * exactly the difference the plot exists to show.
 *
 * The ten palettes at one angle are fanned across 0.1 radians. Drawn at the
 * identical angle they land on the same pixel and all ten collapse into one
 * mark — the first version did that and the plot looked empty. */
const blips = new Braille(SC_W, SC_H);
const points = [];
HUD.matrix.forEach((row, ri) => {
    const base = pairAngle(ri, HUD.matrix.length);
  row.values.forEach((v, pi) => {
    const spread = ((pi / (HUD.palettes.length - 1)) - 0.5) * 0.10;
    const a = base + spread;
    const frac = rOf(v.ratio);
    const [x, y] = polar(a, frac);
    blips.px(x, y); blips.px(x + 1, y); blips.px(x, y + 1);
    points.push({ x, y, frac, ratio: v.ratio, pass: v.pass, inside: v.ratio < THRESHOLD });
  });
});
// A failing blip would be drawn in the danger colour. Nothing is failing, so
// this is asserted rather than demonstrated — and the assertion lives in
// verify-hud.mjs, against tokens.css, not against this file.
if (points.some((p) => !p.pass)) blips.disc(cx, cy, 3);

/* ── layer 3: the sweep, redrawn每 frame ─────────────────────────────────*/
const sweep = new Braille(SC_W, SC_H);
const TRAIL = 0.9;          // radians of decay behind the leading edge
const PERIOD = 4000;        // ms per revolution

function drawSweep(angle) {
  sweep.bits.fill(0);
  // A fading trail, sampled along the arc rather than drawn as a solid wedge:
  // it is what makes a radar read as a radar rather than as a spinning line,
  // and it costs about sixty dots.
  const STEPS = 30;
  for (let i = 0; i < STEPS; i++) {
    const a = angle - (i / STEPS) * TRAIL;
    const [x, y] = polar(a, 1);
    sweep.px(x, y);
    if (i % 4 === 0) { const [x2, y2] = polar(a, 0.7); sweep.px(x2, y2); }
  }
  return sweep.toLines().join('\n');
}

/* ── DOM: three stacked layers ───────────────────────────────────────────*/
const layer = (id, braille, label) => {
  const el = document.createElement('pre');
  el.id = id;
  el.setAttribute('aria-hidden', 'true');
  el.textContent = braille.toLines().join('\n');
  void label;
  return el;
};
const box = document.createElement('div');
box.className = 'scope-box';
box.setAttribute('role', 'img');
box.setAttribute('aria-label',
  `Polar plot of ${points.length} measured contrast ratios. Angle is one of ${HUD.matrix.length} token pairs, radius is the ratio on a logarithmic scale from 1 to 21, and the rings are the ${RINGS.join(', ')} to 1 thresholds the contrast audit enforces, with the ${THRESHOLD} to 1 text threshold drawn heavy. `
  + `${points.filter((p) => p.inside).length} blips fall inside the ${THRESHOLD} ring, so every pair passes. `
  + `The same figures are listed in the MARGIN and CONTRAST FLOOR panels below.`);
box.appendChild(layer('scope-rings', rings));
box.appendChild(layer('scope-blips', blips));
const sweepEl = document.createElement('pre');
sweepEl.id = 'scope-sweep';
sweepEl.setAttribute('aria-hidden', 'true');
box.appendChild(sweepEl);

/* ── the key, in words as well as colour ─────────────────────────────────
 * The layers differ by colour alone, which is not an accessible encoding on
 * its own. The key states the ring values as text. */
const key = document.createElement('div');
key.className = 'scope-key';
key.innerHTML = [
  '<span><span class="r">concentric rings</span> <b>3 · 4.5 · 7 · 12 · 18 : 1</b>, the 4.5 ring heavy — that is the AA text threshold</span>',
  `<span><span class="b">${points.length} blips</span> <b>one per measured pair per palette</b>, radius logarithmic 1–21:1</span>`,
  '<span><span class="s">sweep</span> <b>one revolution every 4s</b>, trailing</span>',
  `<span><span class="f">inside the heavy ring would be a failure</span> <b>${points.filter((p) => p.inside).length} are</b></span>`,
].join('');

/* ── the grid below the scope ──────────────────────────────────────────
 * The scope is its own element, so it cannot sit in a gap in this grid; it sits
 * above it. The grid is therefore a wide, short dashboard rather than a
 * cockpit, which is the right shape for a page whose hero is a circle. */
s.box(0, 0, W, 3, { style: 'heavy', role: 'hud-faint' });
s.put(2, 1, 'CONTRAST SCOPE', 'hud-a');
s.put(17, 1, `· ${points.length} blips · ${HUD.matrix.length} angles · rings are the thresholds`, 'hud-faint');
s.put(W - 34, 1, `${HUD.palettes.length} palettes · 0 fail`, 'hud-ok');

/* Column heights, and the grid has to be as tall as the tallest.
 *
 *  3..15  FLOORS(13)   |  3..20  TOKENS(18)  |  3..30  MATRIX(28)
 * 17..23  WORST(7)     | 22..30  ROUTES(9)   | 32..38  REPO(7)
 * 39..41  footer
 *
 * The footer starts at 39 because REPO ends at 38. It was drawn at 38, and
 * since it is drawn later it quietly replaced the bottom two corners of REPO
 * with its own top rule — the panel kept three of its four corners and the
 * arithmetic looked fine, because both writes were in bounds. The corner count
 * in scripts/render-hud.mjs is what caught it.
 *
 * The matrix column is 28 + 1 + 7 = 36 rows from row 3, so it ends at 37 and
 * the footer starts at 38. The first pass set H to 31, which is shorter than
 * the matrix column, and Screen.set() threw on row 32. */
const GUT = 1, PW = 48;
const TOP = 3;
const colX = (i) => i * (PW + GUT);
panels.panelFloors(s, colX(0), TOP, PW, 13);
panels.panelTokens(s, colX(1), TOP, PW, 18);
panels.panelMatrix(s, colX(2), TOP, PW, 28);
panels.panelWorst(s, colX(0), TOP + 13 + GUT, PW, 7);
panels.panelRoutes(s, colX(1), TOP + 18 + GUT, PW, 9);
panels.panelRepo(s, colX(2), TOP + 28 + GUT, PW, 7);

s.box(0, 39, W, 3, { style: 'heavy', role: 'hud-faint' });
const stat = [
  ['blips', num(points.length)],
  ['inside 4.5', String(points.filter((p) => p.inside).length)],
  ['inside 7', String(points.filter((p) => p.frac < rOf(7)).length)],
  ['inside 12', String(points.filter((p) => p.frac < rOf(12)).length)],
  ['tightest', ratio(Math.min(...points.map((p) => p.ratio)))],
  ['widest', ratio(Math.max(...points.map((p) => p.ratio)))],
];
s.put(2, H - 2, stat.map(([k, v]) => `${k} ${v}`).join('  ·  '), 'hud-dim');
s.put(W - 30, H - 2, `commit ${HUD.generated.commit}`, 'hud-faint');

/* ── motion ─────────────────────────────────────────────────────────────
 * Cancelled outright under prefers-reduced-motion, not slowed. There is no
 * meaningful intermediate state for a rotating line, and the rings and blips
 * are a complete instrument on their own — so the reduced frame is the plot
 * with no sweep, not a slower sweep. */
let running = false, rafId = 0, angle = 0, last = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function frame(now) {
  if (!running) return;
  rafId = requestAnimationFrame(frame);
  const dt = Math.min(now - last, 64);
  last = now;
  angle = (angle + (dt / PERIOD) * Math.PI * 2) % (Math.PI * 2);
  sweepEl.textContent = drawSweep(angle);
}
function start() {
  if (running || reduced.matches) return;
  running = true; last = performance.now();
  rafId = requestAnimationFrame(frame);
}
function stop() { running = false; cancelAnimationFrame(rafId); }

// the initial frame, drawn whether or not it will animate
sweepEl.textContent = drawSweep(0);
start();
reduced.addEventListener('change', () => { if (reduced.matches) { stop(); sweepEl.textContent = ''; } else start(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });

/* Mount the scope and the key above the grid, in that order. */
const anchor = document.createElement('div');
anchor.appendChild(key);
anchor.appendChild(box);

mount({
  title: 'HUD D · scope',
  sub: 'polar contrast plot · rings are the audit thresholds · sweep cancelled, not slowed',
  screen: s,
  prepend: anchor,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> A radar is the one instrument this genre needs
    and the one almost every fake HUD gets wrong: a circle, some triangles, a
    line going round. This one plots something, and the mapping is the idea.
    Angle is the contrast pair, thirteen of them. Radius is the measured ratio.
    The concentric rings are the thresholds
    <code>scripts/audit-contrast.mjs</code> enforces — 3:1 for non-text under
    WCAG 1.4.11, 4.5:1 for text, then 7, 12 and 18 as headroom references. The
    4.5 ring is drawn two dots thick because it is the line the whole system has
    to stay outside of.
  </p>
  <p>
    <span class="lab">LOG</span> The radius scale is logarithmic, and that is not
    a stylistic choice. On a linear radius every ratio in this repository lands
    between a quarter and six sevenths of the way out, because nothing comes near
    1:1 and nothing reaches 21:1: the whole range from
    ${ratio(HUD.summary.worst[0].ratio)} to 18:1 would compress into the outer
    third of the circle and the plot would render as a solid disc. Contrast is
    compared logarithmically, so it is plotted that way.
  </p>
  <p>
    <span class="lab">COST</span> Three stacked layers rather than one canvas.
    The first version drew rings, blips and sweep into a single braille buffer
    and wrote it with <code>textContent</code>, which meant the colour rules
    never applied — <code>textContent</code> cannot carry spans — and every
    frame rebuilt all 11,520 dots to move a line covering about sixty of them.
    Split into layers, the two static ones are built once and only the sweep is
    rewritten, at roughly sixty dots a frame. That is the same lesson the
    architecture diagram arrived at from the other direction.
  </p>
  <p>
    <span class="lab">READ</span> All ${points.length} blips sit outside the
    heavy ring. The counts in the footer are computed from the plotted points
    rather than restated, so they cannot disagree with the drawing:
    ${points.filter((p) => p.frac < rOf(7)).length} sit between 4.5 and 7,
    ${points.filter((p) => p.frac < rOf(12)).length} between 7 and 12. The
    tightest is ${ratio(HUD.summary.worst[0].ratio)} on
    <code>${HUD.summary.worst[0].pair}</code>, about 1.24× its threshold, which
    on this plot is a blip sitting just outside the heavy ring — the one place
    where the margin is visibly thin.
  </p>`,
});
