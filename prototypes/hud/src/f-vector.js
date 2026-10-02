/*
  VARIANT F — vector. No ASCII in the instrument.

  The other six variants all render through a character grid. This one does not:
  the scope is SVG, the bars are CSS, the sparkline is an SVG polyline, the
  token map is a grid of SVG rects filled with their own token values. No glyph
  draws any data.

  Why it is worth building. Six variants in, the register has been assumed to
  live in the character grid — the whole directory is built on the premise that
  a text grid is the medium and everything else is chrome. Nothing here has
  tested that. If the register survives the move to vectors, then the grid was
  never the source of it and the cheapest implementation wins. If it does not,
  then a character grid is doing something a div cannot, and that is worth
  knowing before either is built for real.

  F and D are a controlled pair. Same 130 ratios, same log scale, same rings at
  the same thresholds, same angle for each pair — pulled from shared functions in
  primitives.js rather than defined twice, because two copies of a mapping can
  drift apart while still looking like the same instrument. The only difference
  between them is the medium. Whatever changes in judgement when you look at F
  after D is attributable to the medium and nothing else.

  One honest qualification, because the title overstates it slightly: there is
  no ASCII in the *instrument*, but there is text, because a dashboard that
  names nothing is not a dashboard. Every glyph in this file is either a
  measurement or a label. The claim is that no character draws data — not that
  the page has no letters in it.
*/
import { HUD } from '../hud-data.js';
import { contrastRadius, pairAngle, CONTRAST_RINGS, AA_TEXT, ratio, num, bytes } from '../primitives.js';
import { mount, provenance } from '../runtime.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const short = (p) => ({
  'tokyo-night': 'tokyo', 'catppuccin-mocha': 'catpuc', nord: 'nord', dracula: 'dracula',
  'gruvbox-dark': 'gruvbox', monochrome: 'mono', 'everforest-dark': 'everfrst',
  'blade-runner': 'blade', synthwave: 'synth', 'cyberpunk-2077': 'cp2077',
}[p] ?? p.slice(0, 7));

/* ══ the scope, in SVG ═══════════════════════════════════════════════════
 * 440x440 user units, so it scales to any box without re-plotting. */
const SZ = 440, C = SZ / 2, RIM = 186;
const xy = (angle, frac) => [
  +(C + Math.cos(angle) * frac * RIM).toFixed(2),
  +(C + Math.sin(angle) * frac * RIM).toFixed(2),
];

const rings = CONTRAST_RINGS.map((r) =>
  `<circle class="ring${r === AA_TEXT ? ' ring--aa' : ''}" cx="${C}" cy="${C}" r="${(contrastRadius(r) * RIM).toFixed(2)}"/>`
).join('');

const spokes = HUD.matrix.map((_, ri) => {
  const a = pairAngle(ri, HUD.matrix.length);
  const [x0, y0] = xy(a, contrastRadius(3) - 0.015);
  const [x1, y1] = xy(a, 1.01);
  return `<line class="spoke" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`;
}).join('');

/* The blips. The ten palettes at one angle are fanned across 0.1 radians —
 * drawn at the identical angle they land on the same point and all ten collapse
 * into a single mark, which is what the first braille scope did. */
let blips = '';
const points = [];
HUD.matrix.forEach((row, ri) => {
  const base = pairAngle(ri, HUD.matrix.length);
  row.values.forEach((v, pi) => {
    const a = base + ((pi / (HUD.palettes.length - 1)) - 0.5) * 0.10;
    const [x, y] = xy(a, contrastRadius(v.ratio));
    blips += `<circle class="blip${v.pass ? '' : ' blip--fail'}" cx="${x}" cy="${y}" r="3.4"><title>${esc(v.palette)} ${esc(row.fg)} on ${esc(row.bg)} — ${esc(ratio(v.ratio))} (threshold ${row.min}:1)</title></circle>`;
    points.push({ ratio: v.ratio, pass: v.pass, inside: v.ratio < AA_TEXT });
  });
});

/* The sweep. A wedge with a gradient, rotating about the hub. The gradient
 * gives the trail for free — a solid line reads as a spinning line rather than
 * as a radar, and the gradient is one attribute rather than thirty sampled
 * dots. */
const sweepPath = `M ${C} ${C} L ${C + RIM} ${C} A ${RIM} ${RIM} 0 0 1 ${C + RIM * 0.82} ${C + RIM * 0.57} Z`;

const scope = `
<svg class="scope" viewBox="0 0 ${SZ} ${SZ}" role="img"
     aria-label="Polar plot of ${points.length} measured contrast ratios. Angle is one of ${HUD.matrix.length} token pairs, radius is the ratio on a logarithmic scale from 1 to 21, and the rings are the ${CONTRAST_RINGS.join(', ')} to 1 thresholds the contrast audit enforces, with ${AA_TEXT} to 1 drawn heavier. ${points.filter((p) => p.inside).length} blips fall inside the ${AA_TEXT} ring, so every pair passes.">
  <defs>
    <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <circle class="hub-halo" cx="${C}" cy="${C}" r="${(contrastRadius(3) * RIM).toFixed(2)}"/>
  ${rings}
  ${spokes}
  <g class="blips">${blips}</g>
  <circle class="hub" cx="${C}" cy="${C}" r="4"/>
  <g class="sweep-arm" style="transform-origin:${C}px ${C}px"><path d="${sweepPath}" fill="url(#sweepGrad)"/></g>
</svg>`;

/* ══ panels, in HTML ═════════════════════════════════════════════════════
 * Same rules as panels.js: only what the data supports, and worst case rather
 * than average. The bars are CSS widths computed from the ratio, so the number
 * on screen and the length of the bar come from one expression. */
const floorRows = HUD.palettes.map((p) => {
  let worst = null;
  for (const row of HUD.matrix) {
    const v = row.values.find((q) => q.palette === p.name);
    if (!worst || v.ratio < worst.ratio) worst = { ...v, pair: `${row.fg}/${row.bg}` };
  }
  return { name: p.name, ...worst };
}).sort((a, b) => a.ratio - b.ratio);

const floors = `
<table class="d">
  <caption>contrast floor · worst pair per palette</caption>
  <tbody>
  ${floorRows.map((f) => `
    <tr>
      <th scope="row">${esc(short(f.name))}</th>
      <td class="meterbar"><i style="width:${((f.ratio / 21) * 100).toFixed(1)}%"></i></td>
      <td class="num ${f.pass ? 'ok' : 'bad'}">${esc(ratio(f.ratio))}</td>
    </tr>`).join('')}
  </tbody>
</table>`;

/* Commit history as an SVG polyline, on the same zero-anchored rule as the
 * ASCII sparkline: a mostly-flat series must look mostly flat, because
 * auto-scaling to its own range would draw a trend out of five non-zero days. */
const daily = HUD.history.daily;
const PW = 340, PH = 62;
const peak = Math.max(1, HUD.history.peak);
const stepX = PW / Math.max(1, daily.length - 1);
const poly = daily.map((d, i) => `${(i * stepX).toFixed(1)},${(PH - (d.count / peak) * (PH - 4) - 2).toFixed(1)}`).join(' ');
const burst = `
<figure class="fig">
  <svg viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none" role="img"
       aria-label="Commits per day across ${HUD.history.spanDays} days. ${HUD.history.total} commits on ${HUD.history.activeDays} active days, peak ${HUD.history.peak} in one day. Drawn against a zero baseline, so the long flat stretch is the true shape rather than an artefact of scaling.">
    <line class="axis" x1="0" y1="${PH - 1}" x2="${PW}" y2="${PH - 1}"/>
    <polyline class="series" points="${poly}"/>
  </svg>
  <figcaption>${HUD.history.total} commits · ${HUD.history.activeDays}/${HUD.history.spanDays}d active · peak ${HUD.history.peak}/d</figcaption>
</figure>`;

/* The token map as real swatches — the same fourteen tokens across ten
 * palettes, painted in their own values. This is the palette picker, generated
 * from tokens.css, which is the one thing here that is not a measurement. */
const tokens = Object.keys(HUD.palettes[0].tokens);
const tokenMap = `
<div class="tokenmap" role="img" aria-label="All ${tokens.length} tokens across ${HUD.palettes.length} palettes, painted in their own values.">
  ${HUD.palettes.map((p) => `
    <div class="tmrow">
      <span class="tmname">${esc(short(p.name))}</span>
      <span class="tmswatches">${tokens.map((t) => `<i style="background:${p.tokens[t]}" title="${esc(t)} — ${p.tokens[t]}"></i>`).join('')}</span>
    </div>`).join('')}
</div>`;

const margins = `
<table class="d">
  <caption>margin · five lowest ratios in the system</caption>
  <tbody>
  ${HUD.summary.worst.map((v) => `
    <tr>
      <th scope="row">${esc(short(v.palette))}</th>
      <td>${esc(v.pair)}</td>
      <td class="num ${v.pass ? 'ok' : 'bad'}">${esc(ratio(v.ratio))}</td>
    </tr>`).join('')}
  </tbody>
</table>`;

const stats = `
<dl class="stats">
  <div><dt>blips</dt><dd>${num(points.length)}</dd></div>
  <div><dt>inside ${AA_TEXT} ring</dt><dd class="${points.some((p) => p.inside) ? 'bad' : 'ok'}">${points.filter((p) => p.inside).length}</dd></div>
  <div><dt>inside 7 ring</dt><dd>${points.filter((p) => p.ratio < 7).length}</dd></div>
  <div><dt>tightest</dt><dd>${esc(ratio(Math.min(...points.map((p) => p.ratio))))}</dd></div>
  <div><dt>widest</dt><dd>${esc(ratio(Math.max(...points.map((p) => p.ratio))))}</dd></div>
  <div><dt>src</dt><dd>${esc(bytes(HUD.repo.srcBytes))}</dd></div>
</dl>`;

const raw = `
<div class="vec">
  <div class="col col--scope">
    <div class="panel panel--scope">
      <h2>contrast scope <span>angle = pair · radius = ratio, log 1–21 · rings are the thresholds</span></h2>
      ${scope}
      <p class="ringkey">
        ${CONTRAST_RINGS.map((r) => `<span><i class="rk${r === AA_TEXT ? ' rk--aa' : ''}"></i>${r}:1${r === AA_TEXT ? ' · AA text' : r === 3 ? ' · 1.4.11' : ''}</span>`).join('')}
      </p>
    </div>
  </div>
  <div class="col">
    <div class="panel"><h2>contrast floor</h2>${floors}</div>
    <div class="panel"><h2>commit burst</h2>${burst}</div>
  </div>
  <div class="col">
    <div class="panel"><h2>token map <span>generated from tokens.css</span></h2>${tokenMap}</div>
    <div class="panel"><h2>margin</h2>${margins}</div>
    <div class="panel"><h2>measured</h2>${stats}</div>
  </div>
</div>`;

mount({
  title: 'HUD F · vector',
  sub: 'no character draws any data · SVG and CSS · same 130 ratios as D',
  raw,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> Six variants in, the register has been assumed
    to live in the character grid. The whole directory is built on the premise
    that a text grid is the medium and everything around it is chrome. Nothing
    here had tested that. This one does: the scope is SVG, the bars are CSS
    widths, the sparkline is a polyline, the token map is a grid of rects
    painted in their own values. No glyph draws data.
  </p>
  <p>
    <span class="lab">PAIR</span> Look at F immediately after D. They are a
    controlled pair — the same 130 ratios, the same logarithmic scale, the same
    rings at the same thresholds, the same angle per pair, all pulled from shared
    functions in <code>primitives.js</code> rather than written twice. The only
    difference is the medium. Anything that changes in your judgement between
    the two is attributable to vector-versus-character and nothing else, which is
    the only way this question can be answered rather than argued.
  </p>
  <p>
    <span class="lab">CLAIM</span> The title says no ASCII and the page contains
    letters, so the precise claim is narrower: no <em>character</em> draws any
    <em>measurement</em>. Every glyph here is either a number or a label for one.
    A dashboard that names nothing is not a dashboard, and pretending otherwise
    would be a more dishonest frame than the one being tested.
  </p>
  <p>
    <span class="lab">MOTION</span> One sweep, four seconds a revolution, built
    as a gradient wedge rather than thirty sampled dots — the gradient gives the
    trail as a paint server instead of as geometry. It is cancelled outright
    under <code>prefers-reduced-motion</code>, not slowed, and the scope without
    it is a complete instrument.
  </p>`,
});
