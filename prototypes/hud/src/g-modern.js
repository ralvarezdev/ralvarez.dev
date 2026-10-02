/*
  VARIANT G — modern terminal. The second control.

  E removed braille, heavy frames, motion and the swatches. This removes one
  more thing, and it is the last structural one: every box-drawing character.
  No rules, no corners, no frames, no borders drawn in glyphs. What separates
  one group of numbers from the next is a blank line and a dim heading, and
  what aligns a label to its value is the monospace grid doing what it is for.

  That leaves the register of a well-made command line tool rather than a
  science-fiction readout. Think the output of gh, btop or k9s: no ornament at
  all, colour used only where it carries meaning, and an enormous amount of
  information per line.

  The window is drawn in CSS, not in characters, and that is the point of the
  variant. A rounded, bordered container is a window in the same way a browser
  window is a window — it is chrome around output, not part of the output. Every
  other variant in this directory draws its own frame in glyphs, which means the
  frame is inside the text and cannot be restyled, cannot be made responsive,
  and costs a column at each edge. This one costs nothing and is a real rounded
  rectangle.

  There is a genuine tension with the geometry rule the rest of the site
  follows, which is that rounded means a window and square means part of the
  page. This is a window, so rounded is the consistent answer rather than the
  inconsistent one — but it is worth noticing that the rule and this variant
  agree, and that a reader who saw the site and then saw this would not find it
  jarring. Whether that is a coincidence is a fair thing to be suspicious about.

  The title bar says "task hud:render" because that is the command that
  produces this file. It is not a caption; it is true.
*/
import { Screen, bar, spark, ratio, num, bytes } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels, setFrameStyle, shortName } from '../panels.js';
import { mount, provenance } from '../runtime.js';

/* No frames at all. Panels draw their data; the layout below supplies the
 * headings and the whitespace, which is the whole difference between this and
 * variant E. */
setFrameStyle(false);

/* Tells the stylesheet which variant this is, so the window chrome can be
 * scoped to it. Every other variant draws its frame in glyphs and needs
 * nothing; this one draws its frame in CSS, and the whole argument of the
 * variant is that a frame is chrome rather than content. */
document.body.dataset.variant = 'g';

const W = 96, H = 46;
const s = new Screen(W, H);
const L = 2;                     // one indent, the way an indented tool prints
const COL = 34;                  // label column width
const NAME = 10;                 // shortName is at most 8; 10 leaves a gap
const GUT = 3;

/* ── headings ───────────────────────────────────────────────────────────
 * Uppercase, dim, one blank line above. That is a section separator, and it
 * is made of nothing but a change of weight and some vertical space. */
let y = 0;
const gap = () => { y += 1; };
const heading = (t) => {
  gap();
  s.put(L, y, t.toUpperCase(), 'hud-faint');
  y += 1;
};

/* ── header ─────────────────────────────────────────────────────────────*/
s.put(L, y, 'HUD G', 'hud-a');
s.put(L + 7, y, 'modern terminal — no box-drawing at all', 'hud-faint');
s.put(W - 24, y, `commit ${HUD.generated.commit}`, 'hud-faint');
y += 1;
s.put(L, y, `${HUD.palettes.length} palettes · ${HUD.summary.checks} ratios · ${HUD.skills.total} skills · ${HUD.history.total} commits`, 'hud-faint');
y += 1;

/* ── contrast floor ─────────────────────────────────────────────────────*/
heading('contrast floor · worst pair per palette');
{
  const floors = HUD.palettes.map((p) => {
    let worst = null;
    for (const row of HUD.matrix) {
      const v = row.values.find((q) => q.palette === p.name);
      if (!worst || v.ratio < worst.ratio) worst = { ...v, pair: `${row.fg}/${row.bg}` };
    }
    return { name: p.name, ...worst };
  }).sort((a, b) => a.ratio - b.ratio);

  for (const f of floors) {
    s.put(L, y, shortName(f.name).padEnd(NAME), 'hud-dim');
    s.put(L + NAME, y, bar(f.ratio, 21, 18, { on: f.pass ? '█' : '▓', off: '·' }), f.pass ? 'hud-ok' : 'hud-bad');
    s.put(L + 31, y, ratio(f.ratio).padStart(7), f.pass ? 'hud-ok' : 'hud-bad');
    s.put(L + 40, y, f.pair, 'hud-faint');
    y += 1;
  }
}

/* ── the same five, as two columns ──────────────────────────────────────
 * Side by side rather than stacked, because density per line is the whole
 * register here and a 96-column grid is wasted on one fact per row. */
heading('margin · lowest ratios            routes · source lines');
{
  const routes = [...HUD.repo.routes].sort((a, b) => b.lines - a.lines);
  const maxRoute = Math.max(...routes.map((r) => r.lines));
  const rows = Math.max(HUD.summary.worst.length, routes.length);
  const top = y;
  // shortName, not slice(0, 8): slicing produced "cyberpun" and "monochro",
  // which name no palette. The pair is abbreviated the same way panels.js
  // abbreviates it, rather than cut mid-token into "fg-muted on bg-e".
  const brief = (pair) => pair.replace(' on ', '/').replace('fg-muted', 'fgmut')
    .replace('control-border', 'ctlbd').replace('bg-elev', 'elev');
  HUD.summary.worst.forEach((v, i) => {
    const ry = top + i;
    s.put(L, ry, shortName(v.palette).padEnd(NAME), 'hud-c');
    s.put(L + NAME, ry, brief(v.pair).padEnd(20), 'hud-dim');
    s.put(L + 30, ry, ratio(v.ratio).padStart(7), v.pass ? 'hud-ok' : 'hud-bad');
  });
  const rx = L + 40;
  routes.forEach((r, i) => {
    const ry = top + i;
    s.put(rx, ry, r.route.padEnd(18), 'hud-dim');
    s.put(rx + 18, ry, bar(r.lines, maxRoute, 12, { on: '█', off: '·' }), 'hud-b');
    s.put(rx + 31, ry, String(r.lines).padStart(5), 'hud-faint');
  });
  y = top + rows;
}

/* ── skills ─────────────────────────────────────────────────────────────*/
heading('skills · from docs/profile.md');
{
  const groups = HUD.skills.groups;
  const max = Math.max(...groups.map((g) => g.items.length));
  for (const g of groups) {
    // 'Programming languages' is 21 characters. padEnd(21) on a 21-character
    // string adds nothing, so the bar started flush against the label — which is
    // how a label that is exactly the field width silently loses its gap.
    s.put(L, y, g.group.padEnd(22), 'hud-dim');
    s.put(L + 22, y, bar(g.items.length, max, 22, { on: '█', off: '·' }), 'hud-b');
    s.put(L + 45, y, String(g.items.length).padStart(3), 'hud-faint');
    y += 1;
  }
}

/* ── commit history, as a tool would print it ───────────────────────────
 * A sparkline needs a y axis to mean anything, so this one states its scale
 * rather than leaving the reader to infer it. E drew the same series in a
 * frame; here it is a line of text with a caption. */
heading('commit burst · per day, zero-anchored');
{
  const plotW = W - L * 2 - 26;
  const rows = spark(HUD.history.daily.map((d) => d.count), {
    width: plotW, rows: 6, max: HUD.history.peak,
  });
  const top = y;
  rows.forEach((line, i) => {
    s.put(L, top + i, line, 'hud-ok');
    if (i === 0) s.put(L + plotW + 2, top + i, `peak ${HUD.history.peak}/day`, 'hud-faint');
  });
  y = top + rows.length;
  s.put(L, y, `${HUD.history.total} commits over ${HUD.history.spanDays} days, ${HUD.history.activeDays} of them active`.padEnd(70), 'hud-faint');
  s.put(L + 70, y, `since ${HUD.history.first}`, 'hud-faint');
  y += 1;
}

/* ── repo and log ───────────────────────────────────────────────────────*/
heading('repo                          log · recent subjects');
{
  const facts = [
    ['src files', num(HUD.repo.srcFiles)],
    ['src size', bytes(HUD.repo.srcBytes)],
    ['route loc', num(HUD.repo.routeLoc)],
    ['components', String(HUD.repo.components)],
    ['scripts', String(HUD.repo.scripts)],
  ];
  const top = y;
  facts.forEach(([k, v], i) => {
    s.put(L, top + i, k.padEnd(12), 'hud-dim');
    s.put(L + 12, top + i, String(v).padStart(10), 'hud-faint');
  });
  const rx = L + COL + GUT;
  HUD.history.recent.slice(0, 6).forEach((subject, i) => {
    const ry = top + i;
    const colon = subject.indexOf(':');
    const type = colon > 0 ? subject.slice(0, colon) : '';
    const rest = colon > 0 ? subject.slice(colon + 1).replace(/^\s+/, '') : subject;
    s.put(rx, ry, type.padEnd(6), 'hud-warn');
    s.put(rx + 7, ry, rest.slice(0, W - rx - 9), 'hud-dim');
  });
  y = top + Math.max(facts.length, 6);
}

/* ── the projects, because three lines is the whole public portfolio ────*/
heading('projects');
for (const p of HUD.projects) {
  s.put(L, y, p.id.padEnd(14), 'hud-a');
  s.put(L + 14, y, p.lang.padEnd(9), 'hud-c');
  s.put(L + 23, y, p.note, 'hud-dim');
  y += 1;
}

gap();
panels.provenanceLine(s, L, y, W - L * 2);
s.put(L, y + 1, 'no box-drawing characters in this page — the only glyphs are letters, digits and blocks', 'hud-faint');

mount({
  title: 'HUD G · modern terminal',
  sub: 'no frames, no rules, no corners — alignment, whitespace and colour only',
  screen: s,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> E removed braille, heavy frames, motion and
    the swatches. This removes the last structural thing: every box-drawing
    character. No rules, no corners, no borders drawn in glyphs. What separates
    one group of numbers from the next is a blank line and a dim heading, and
    what aligns a label to its value is the monospace grid doing what it is
    for. What is left is the register of a well-made command line tool — gh,
    btop, k9s — rather than a science-fiction readout.
  </p>
  <p>
    <span class="lab">WINDOW</span> The frame here is CSS, not characters, and
    that is the argument. A rounded, bordered container is a window in the same
    sense a browser window is a window: chrome around output, not part of it.
    Every other variant draws its own frame in glyphs, which means the frame is
    <em>inside</em> the text — it cannot be restyled, cannot be made responsive,
    and costs a column at each edge. This one costs nothing.
  </p>
  <p>
    It also agrees with the geometry rule the rest of the site follows, that
    rounded means a window and square means part of the page. This is a window,
    so rounded is the consistent answer rather than the inconsistent one — which
    is either reassuring or suspicious, and worth deciding which.
  </p>
  <p>
    <span class="lab">READ</span> The title bar says
    <code>task hud:render</code> because that is the command that produces this
    file. It is not a caption, it is true — and it is the honest framing for a
    page of numbers, better than inventing a title for it. The commit burst
    states its scale in words rather than leaving the reader to infer it from
    the shape, and two of the panels are set side by side because density per
    line is the entire register and a 96-column grid is wasted on one fact per
    row.
  </p>`,
});
