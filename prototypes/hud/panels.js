/* ═══ panels ═══════════════════════════════════════════════════════════════
 *
 * One builder per real dataset. Each draws into a Screen at a given rectangle
 * and returns nothing, so a variant is a layout and nothing else.
 *
 * They are shared rather than copied per variant for the same reason the palette
 * is generated: five copies of a panel is five things that can disagree. When
 * the commit-burst sparkline was wrong, it was wrong once.
 *
 * Every panel obeys two rules.
 *
 * It only draws what the data supports. A panel given 4 rows shows 4 facts. It
 * does not pad, and it does not invent a plausible-looking filler row, which is
 * the specific failure mode of a HUD and the reason this whole exercise is
 * worth constraining.
 *
 * It states its own worst case. A gauge that only ever shows good news is
 * decoration. The contrast panels all show the minimum ratio found, not the
 * average, because the minimum is the number that decides whether the thing
 * works.
 */
import { Screen, Braille, bar, spark, sparkBraille, ratio, num, bytes, shortDate } from './primitives.js';
import { HUD as D } from './hud-data.js';

/* No bind() step. An earlier version took the dataset through a setter, which
 * bought nothing and created a failure mode where a panel rendered nothing at
 * all because a caller had forgotten one line. A module that imports its data
 * cannot be half-initialised. */

/* ── frame style ──────────────────────────────────────────────────────────
 * One setting for the whole module rather than a per-panel option, because a
 * variant's register is a page-level decision. Variant E exists to test what is
 * left when the heavy frames are removed, and it was drawing them anyway: every
 * panel defaulted to 'heavy' and eleven call sites all said nothing about it. So
 * the claim on the page was false and the experiment was not being run.
 */
let FRAME = 'heavy';
// Named drawFrame rather than frame: panelMatrix and panelTokens both take an
// option called `frame`, and a parameter shadows a function of the same name in
// the enclosing scope, so `frame(s, x, y, ...)` resolved to the option.
export const setFrameStyle = (style) => { FRAME = style; };
export const getFrameStyle = () => FRAME;
const drawFrame = (s, x, y, w, h, opts = {}) => {
  if (FRAME === false || opts.frame === false) return;
  s.box(x, y, w, h, {
    style: opts.frame && opts.frame !== true ? opts.frame : FRAME,
    title: opts.title,
    role: 'hud-dim',
    titleRole: 'hud-a',
  });
};

/* Abbreviations so a 17-column panel can name a palette without truncating it
 * into uselessness. Derived from the real label, not hand-maintained.
 *
 * Exported because two variants needed it and both were inventing their own
 * truncation — one produced "cyberpun", which names no palette at all. An
 * abbreviation is a decision, and decisions about identity belong in one place. */
export const SHORT = {
  'tokyo-night': 'tokyo', 'catppuccin-mocha': 'catpuc', nord: 'nord', dracula: 'dracula',
  'gruvbox-dark': 'gruvbox', monochrome: 'mono', 'everforest-dark': 'everfrst',
  'blade-runner': 'blade', synthwave: 'synth', 'cyberpunk-2077': 'cp2077',
};
export const shortName = (p) => SHORT[p] ?? p.slice(0, 7);

/* ── worst passing ratio per palette ──────────────────────────────────────
 * The number that matters for a palette is its floor, not its average. A
 * palette can look excellent on eleven pairs and be unusable on the twelfth. */
export function panelFloors(s, x, y, w, h, { title = 'CONTRAST FLOOR · worst pair per palette' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const rows = h - 2;
  if (rows < 1) return;
  const byName = new Map(D.palettes.map((p) => [p.name, p]));

  const floors = D.palettes.map((p) => {
    let worst = null;
    for (const row of D.matrix) {
      const v = row.values.find((q) => q.palette === p.name);
      if (!worst || v.ratio < worst.ratio) worst = { ...v, pair: row.fg + '/' + row.bg, min: row.min };
    }
    return { name: p.name, ...worst };
  }).sort((a, b) => a.ratio - b.ratio);

  const CEIL = 21;
  const labelW = 8;
  const numW = 7;
  const barW = Math.max(4, w - 2 - labelW - numW - 2);

  floors.slice(0, rows).forEach((f, i) => {
    const ry = y + 1 + i;
    const p = byName.get(f.name);
    s.put(x + 2, ry, shortName(f.name).padEnd(labelW), p?.group === 'cinematic' ? 'hud-c' : 'hud-dim');
    // a passing floor is green, a failing one red. There are none failing, and
    // the code that would paint one red is the same code that is running now.
    s.put(x + 2 + labelW, ry, bar(f.ratio, CEIL, barW, { on: f.pass ? '█' : '▓', off: '·' }), f.pass ? 'hud-ok' : 'hud-bad');
    s.put(x + 2 + labelW + barW + 1, ry, ratio(f.ratio).padStart(numW), f.pass ? 'hud-ok' : 'hud-bad');
  });
  return s;
}

/* ── the full contrast matrix, as a braille bar matrix ────────────────
 *
 * One row per token pair, one bar per palette, two braille cells of height so
 * each bar has eight levels.
 *
 * Two things were wrong with the first attempt and both made the output
 * unreadable rather than wrong-looking, which is the worst combination.
 *
 * The bars were laid out over braille DOT rows while the labels were placed
 * over braille CELL rows, using different divisors. Nothing lined up: every
 * label sat beside a band belonging to a different pair. The fix is to allocate
 * each row a band of whole cells first and then dither inside it, so the label
 * and the data are addressing the same space by construction.
 *
 * The scale was absolute, log-scaled against the 21:1 theoretical maximum.
 * Every real ratio in this repository falls between 5.57 and 18, which on that
 * scale is 56% to 95% — the entire dataset rendered as a bright mush with no
 * internal structure. Bar height is now the ratio as a multiple of that pair's
 * own threshold, full at 3x, so the quantity on screen is headroom over the
 * line the pair has to clear. A pair at exactly 1.00x draws one third of a
 * cell, which is what "passing with nothing to spare" should look like.
 */
export function panelMatrix(s, x, y, w, h, { title = 'CONTRAST MATRIX · bar = ratio ÷ threshold, full at 5×', frame = true } = {}) {
  // frame: false draws the data without a box, for a variant that supplies its
  // own. The alternative — draw the box, then scrub the cells afterwards — left
  // the bottom edge behind, so a second frame appeared nested inside the first.
  drawFrame(s, x, y, w, h, { title, frame });
  const labelW = 15;
  const gridX = x + 1 + labelW;
  const gridCells = w - 2 - labelW;
  const gridRows = h - 2;
  if (gridCells < 2 || gridRows < 2) return s;

  const rows = D.matrix;
  const nPal = D.palettes.length;
  // Two cells per pair, so eight dot levels per bar. The divisor is gridRows,
  // not gridRows - 1: the frame already accounts for the border, so reserving a
  // further row here left a 28-row panel drawing its thirteen pairs into the top
  // fifteen rows and leaving thirteen blank. floor(26/13) is exactly 2, which is
  // what a two-cell band should be.
  const cellBand = Math.max(1, Math.floor(gridRows / rows.length));
  const dotBand = cellBand * 4;
  const b = new Braille(gridCells, gridRows);
  // dots per palette, with the remainder spread across the leading palettes so
  // the last bar is not systematically thinner than the others
  const base = Math.floor((b.pw - 1) / nPal);
  let extra = (b.pw - 1) - base * nPal;
  const palX = (pi) => {
    const x0 = pi * base + Math.min(pi, extra);
    const w = base + (pi < extra ? 1 : 0);
    return [x0, w];
  };

  rows.forEach((row, ri) => {
    const cellTop = ri * cellBand;
    row.values.forEach((v, pi) => {
      const margin = v.ratio / row.min;              // 1.0 == exactly at the line
      // Full scale at 5x, not 3x. At 3x the eight text-threshold pairs, which
      // run from 15:1 to 18:1 against a 4.5:1 line, all landed above the top of
      // the scale and drew as solid bars — eight identical rows. The margin
      // range that actually exists in this repository is about 1.2x to 4.5x, so
      // the scale has to be set by the data's own extent or it flatters itself.
      const t = Math.max(0, Math.min(1, margin / 5));
      const [x0, w] = palX(pi);
      const lit = Math.max(v.pass ? 1 : 0, Math.round(t * dotBand));
      for (let k = 0; k < lit; k++) {
        const y = cellTop * 4 + (dotBand - 1 - k);
        if (y >= b.ph) continue;
        for (let i = 0; i < w; i++) b.px(x0 + i, y);
      }
    });
  });

  // A Braille is rendered to glyphs and then blitted as text. The bars are one
  // colour, which is honest here: every pair in the system passes, so a
  // per-bar colour would have nothing to distinguish.
  s.blit(gridX, y + 1, b.toLines().slice(0, gridRows), 'hud-b');
  for (let yy = y + 1 + gridRows; yy < y + h; yy++) {
    for (let xx = gridX; xx < x + w - 1; xx++) { s.ch[yy][xx] = ' '; s.role[yy][xx] = null; }
  }

  rows.forEach((row, ri) => {
    const ry = y + 1 + ri * cellBand;
    if (ry >= y + h - 1) return;
    const abbrev = (row.fg === row.bg ? row.fg
      : row.fg.replace('fg-muted', 'fgmut').replace('control-border', 'ctlbd')
    ) + '/' + row.bg.replace('bg-elev', 'elev');
    s.put(x + 2, ry, abbrev.slice(0, labelW - 1), row.kind === 'graphic' ? 'hud-warn' : 'hud-dim');
  });
  return s;
}

/* ── commit history ──────────────────────────────────────────────────────
 * Real, and lopsided. 23 commits across 5 active days inside a 329-day span, so
 * the series is mostly floor with one spike. The panel says so in words as well
 * as showing it, because a sparkline of a mostly-empty series invites the reader
 * to assume the zeros are a rendering fault.
 */
export function panelBurst(s, x, y, w, h, { title = 'COMMIT BURST · commits per day' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const hh = D.history;
  const bodyH = h - 3;
  if (bodyH < 1) return;

  const counts = hh.daily.map((d) => d.count);
  const plotW = w - 2 - 7;
  const series = spark(counts, { width: plotW, rows: bodyH, max: hh.peak });

  s.blit(x + 2, y + 1, series, 'hud-ok');

  // a floor rule, so the long flat stretch reads as zero rather than as a gap
  const floorY = y + bodyH;
  if (floorY < y + h - 1) s.hline(x + 2, x + 1 + plotW, floorY, '─', 'hud-faint');

  // The two strings used to overlap into "peak 101 Oct 2". Measured, then
  // truncated to whatever is actually left, rather than each assuming it has
  // the whole width.
  const date = shortDate(hh.last);
  const room = w - 4 - date.length - 2;
  // Two sentences, trimmed to fit, rather than one long one cut off wherever it
  // happens to run out. "5/329d active · peak 15/d" in a 30-column slot became
  // "5/329d active · p", which is worse than saying less.
  const full = `${hh.total} commits · ${hh.activeDays}/${hh.spanDays}d active · peak ${hh.peak}/d`;
  const brief = `${hh.total} commits · ${hh.activeDays}/${hh.spanDays}d · peak ${hh.peak}/d`;
  const tiny = `${hh.total} commits · peak ${hh.peak}/d`;
  const foot = [full, brief, tiny].find((t) => t.length <= room) ?? tiny.slice(0, Math.max(0, room));
  s.put(x + 2, y + h - 2, foot, 'hud-dim');
  if (room >= foot.length + 1) s.put(x + w - 2 - date.length, y + h - 2, date, 'hud-b');
  return s;
}

/* ── token luminance map ─────────────────────────────────────────────────
 * Every token's relative luminance across all ten palettes, as a bar grid.
 *
 * This is the one panel that shows the palette system as a system rather than
 * as ten separate themes: the bright band across the middle is the text
 * tokens, and the near-empty rows at the top and bottom are bg, border and
 * fg-faint — the tokens that are dark or dim on purpose.
 *
 * Same cell-band discipline as the matrix above, for the same reason: labels
 * and bars have to address the same rows.
 */
export function panelTokens(s, x, y, w, h, { title = 'TOKEN LUMINANCE · relative, per palette', frame = true } = {}) {
  drawFrame(s, x, y, w, h, { title, frame });
  const labelW = 15;
  const gridX = x + 1 + labelW;
  const gridCells = w - 2 - labelW;
  const gridRows = h - 2;
  if (gridCells < 2 || gridRows < 1) return s;

  const lum = (hex) => {
    const f = (hex ?? '#000').replace('#', '');
    const full = f.length === 3 ? f.split('').map((c) => c + c).join('') : f;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  };

  const names = Object.keys(D.palettes[0].tokens);
  const nPal = D.palettes.length;
  const cellBand = Math.max(1, Math.floor(gridRows / names.length));
  const dotBand = cellBand * 4;
  const b = new Braille(gridCells, gridRows);
  const base = Math.floor((b.pw - 1) / nPal);
  let extra = (b.pw - 1) - base * nPal;
  const palX = (pi) => [pi * base + Math.min(pi, extra), base + (pi < extra ? 1 : 0)];

  names.forEach((t, ti) => {
    const cellTop = ti * cellBand;
    D.palettes.forEach((p, pi) => {
      const v = lum(p.tokens[t]);
      const [x0, wdt] = palX(pi);
      // A floor of one dot. Without it, --bg and --border — which have a
      // relative luminance near zero, correctly — render as four blank rows that
      // read as missing data rather than as very dark colours. The caption says
      // what the floor means so the bar is not taken for a magnitude.
      const lit = Math.max(1, Math.round(v * dotBand));
      for (let k = 0; k < lit; k++) {
        const yy = cellTop * 4 + (dotBand - 1 - k);
        if (yy >= b.ph) continue;
        for (let i = 0; i < wdt; i++) b.px(x0 + i, yy);
      }
    });
  });

  s.blit(gridX, y + 1, b.toLines().slice(0, gridRows), 'hud-c');
  for (let yy = y + 1 + gridRows; yy < y + h; yy++) {
    for (let xx = gridX; xx < x + w - 1; xx++) { s.ch[yy][xx] = ' '; s.role[yy][xx] = null; }
  }

  names.forEach((t, ti) => {
    const ry = y + 1 + ti * cellBand;
    if (ry >= y + h - 1) return;
    s.put(x + 2, ry, t.slice(0, labelW - 1), (t === 'border' || t === 'fg-faint') ? 'hud-faint' : 'hud-dim');
  });
  // say what the one-dot floor means, or a short bar is read as a short colour
  const noteY = y + 1 + names.length * cellBand;
  if (noteY < y + h - 1) {
    s.put(x + 2, noteY, 'min 1 cell = near-zero, not missing', 'hud-faint');
  }
  return s;
}

/* ── skills, as a real taxonomy ──────────────────────────────────────────
 * Straight out of docs/profile.md. A bar per group sized by how many items it
 * holds, which is a real property of the profile rather than an opinion about
 * which skills matter. */
export function panelSkills(s, x, y, w, h, { title = 'SKILLS · from docs/profile.md' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const groups = D.skills.groups;
  const max = Math.max(...groups.map((g) => g.items.length));
  // "Tooling / DevOps" and "Programming languages" are 18 and 21 characters.
  // At 12 every group was cut to "Tooling / D", which loses the distinction
  // between two groups and makes the bar chart unreadable.
  const labelW = Math.min(21, Math.max(8, w - 12));
  const rows = h - 2;

  groups.slice(0, rows).forEach((g, i) => {
    const ry = y + 1 + i;
    s.put(x + 2, ry, g.group.slice(0, labelW - 1).padEnd(labelW), 'hud-dim');
    s.put(x + 2 + labelW, ry, bar(g.items.length, max, Math.max(2, w - 3 - labelW - 3), { on: '▬', off: '·' }), 'hud-b');
    s.put(x + w - 4, ry, String(g.items.length), 'hud-a');
  });
  return s;
}

/* ── routes, by length ─────────────────────────────────────────────────── */
export function panelRoutes(s, x, y, w, h, { title = 'ROUTES · source lines' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const routes = D.repo.routes;
  const max = Math.max(...routes.map((r) => r.lines));
  const labelW = Math.min(18, Math.max(8, w - 10));
  routes.slice(0, h - 2).forEach((r, i) => {
    const ry = y + 1 + i;
    s.put(x + 2, ry, r.route.slice(0, labelW - 1).padEnd(labelW), 'hud-dim');
    s.put(x + 2 + labelW, ry, bar(r.lines, max, Math.max(2, w - 3 - labelW - 4), { on: '█', off: '·' }), 'hud-ok');
    s.put(x + w - 4, ry, String(r.lines), 'hud-a');
  });
  return s;
}

/* ── the five worst ratios in the whole system ─────────────────────────── */
export function panelWorst(s, x, y, w, h, { title = 'MARGIN · five lowest ratios' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  D.summary.worst.slice(0, h - 2).forEach((v, i) => {
    const ry = y + 1 + i;
    // padEnd(8) with an 8-character abbreviation put the pair name flush
    // against it, so "everfrst" and "fg-muted on bg-elev" ran together and read
    // as one token. The gap is now a column of its own.
    s.put(x + 2, ry, shortName(v.palette).padEnd(9), D.palettes.find((p) => p.name === v.palette)?.group === 'cinematic' ? 'hud-c' : 'hud-dim');
    // The same abbreviations the matrix uses. 'fg-muted on bg-elev' is 19
    // characters and the panel has 17, so it was being cut to 'fg-muted on
    // bg-el' — which is not a token name and means nothing.
    const pairW = Math.max(4, w - 21);
    const label = v.pair.replace(' on ', '/').replace('fg-muted', 'fgmut').replace('control-border', 'ctlbd').replace('bg-elev', 'elev');
    s.put(x + 12, ry, label.slice(0, pairW).padEnd(pairW), v.pass ? 'hud-dim' : 'hud-bad');
    s.put(x + w - 8, ry, ratio(v.ratio).padStart(7), v.pass ? 'hud-ok' : 'hud-bad');
  });
  return s;
}

/* ── the palette system as swatches ──────────────────────────────────────
 * The only panel that emits literal colours, and they come from the dataset,
 * which comes from tokens.css. It is a duplicate of the palette picker on the
 * real site, generated from the same source rather than typed out — the failure
 * that let Nord and Monochrome ship 12-digit hex for a week.
 */
export function panelSwatches(s, x, y, w, h, { title = 'SPECTRUM · 10 × 13 tokens' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const names = Object.keys(D.palettes[0].tokens);
  D.palettes.forEach((p, i) => {
    const ry = y + 1 + i;
    if (ry >= y + h - 1) return;
    s.put(x + 2, ry, shortName(p.name).padEnd(8), p.group === 'cinematic' ? 'hud-c' : 'hud-dim');
    names.forEach((t, ti) => {
      const cx = x + 10 + ti;
      if (cx >= x + w - 1) return;
      // background comes from the dataset, which came from tokens.css
      s.set(cx, ry, '█', null, p.tokens[t]);
    });
  });
  return s;
}

/* ── recent work, verbatim ─────────────────────────────────────────────── */
export function panelLog(s, x, y, w, h, { title = 'LOG · recent subjects' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  D.history.recent.slice(0, h - 2).forEach((subject, i) => {
    const ry = y + 1 + i;
    /* Split the conventional-commit type off the subject properly.
     *
     * It used to take split(':')[0] for the type and then subject.slice(12) for
     * the rest, on the assumption that the type plus a colon and a space is
     * twelve characters. "feat:" is five, so the message was cut eleven
     * characters in and every row began mid-word: "ree cinematic palettes",
     * "e theme picker script once". Read the colon, not an assumed offset. */
    const colon = subject.indexOf(':');
    const type = colon > 0 ? subject.slice(0, colon) : '';
    const rest = colon > 0 ? subject.slice(colon + 1).replace(/^\s+/, '') : subject;
    s.put(x + 2, ry, type.padEnd(7), 'hud-warn');
    s.put(x + 9, ry, rest.slice(0, w - 11), 'hud-dim');
  });
  return s;
}

/* ── the architecture diagram's own measurements ─────────────────────────
 * The HUD reporting on the other prototype in the same directory. Every number
 * is measured by the diagram's verifier, not estimated. */
export function panelDiagram(s, x, y, w, h, { title = 'DIAGRAM · measured' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const d = D.diagram;
  if (!d) {
    s.put(x + 2, y + 1, 'prototype not built', 'hud-faint');
    return s;
  }
  const facts = [
    ['grid', `${d.width}×${d.rows} cells`],
    ['journeys', String(d.journeys)],
    ['path cells', num(d.pathCells)],
    ['spans emitted', String(d.spans)],
  ];
  facts.slice(0, h - 2).forEach(([k, v], i) => {
    const ry = y + 1 + i;
    s.put(x + 2, ry, k.padEnd(14), 'hud-dim');
    s.put(x + 16, ry, v, 'hud-ok');
  });
  return s;
}

/* ── repository totals ─────────────────────────────────────────────────── */
export function panelRepo(s, x, y, w, h, { title = 'REPO' } = {}) {
  drawFrame(s, x, y, w, h, { title });
  const r = D.repo;
  const facts = [
    ['src files', num(r.srcFiles)],
    ['src size', bytes(r.srcBytes)],
    ['route loc', num(r.routeLoc)],
    ['components', String(r.components)],
    ['scripts', String(r.scripts)],
  ];
  facts.slice(0, h - 2).forEach(([k, v], i) => {
    const ry = y + 1 + i;
    s.put(x + 2, ry, k.padEnd(13), 'hud-dim');
    s.put(x + w - 9, ry, v.padStart(7), 'hud-a');
  });
  return s;
}

/* ── one line of provenance, drawn into the grid ────────────────────────
 * Every variant carries this. A HUD full of numbers has to say where they came
 * from, or it is indistinguishable from the fake ones.
 *
 * Named provenanceLine rather than provenance because runtime.js exports a
 * provenance() that returns an HTML paragraph, and a variant importing both had
 * no way to tell them apart — it called the grid-drawing one with no arguments
 * and got a TypeError three panels later. */
export function provenanceLine(s, x, y, w) {
  // Kept short enough to survive a 40-column panel. The long form of this
  // statement is in the page below the grid, where there is room for it; the
  // in-grid version is a caption, and a caption cut off mid-word is worse than
  // a short one.
  const full = `read from this repo at ${D.generated.commit} · ${D.generated.asOfCommit}`;
  const txt = full.length <= w ? full : `read from this repo · ${D.generated.commit}`;
  s.put(x, y, txt.slice(0, w), 'hud-faint');
  return s;
}

export const panels = {
  panelFloors, panelMatrix, panelBurst, panelTokens, panelSkills,
  panelRoutes, panelWorst, panelSwatches, panelLog, panelDiagram, panelRepo,
  provenanceLine,
};

export { Screen, Braille, spark, sparkBraille, bar, ratio, num, bytes, shortDate };
