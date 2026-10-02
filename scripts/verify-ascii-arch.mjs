/**
 * Verifier for prototypes/ascii-arch.html
 *
 *   node scripts/verify-ascii-arch.mjs
 *
 * Extracts the real buildDiagram() source out of the shipped HTML and runs it
 * headlessly, so what gets checked is the code that will actually ship rather
 * than a re-implementation of it. A re-implementation would only prove that the
 * re-implementation works, which is precisely the mistake the three ASCII 3D
 * figures nearly shipped.
 *
 * The checks are ordered by how much they have already caught:
 *   - the grid prints, and every row is the same width
 *   - no cell escaped the grid (catches off-by-one box walls)
 *   - no flow path crosses a letter (a packet over a label hides the content)
 *   - flow paths are contiguous
 *   - all nine inbound x outbound pairings exist and all reach both spines
 *   - every semantic role drawn has a CSS rule
 *   - colour literals exist only inside the generated palette block
 *   - the flow never rewrites the diagram's own text
 */
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'prototypes/ascii-arch.html';
const html = readFileSync(file, 'utf8');

// Assembled by concatenation on purpose. These exact literals are the one thing
// a text-editing tool kept duplicating in this repo, and a verifier that cannot
// find its own delimiters is worse than no verifier.
const BLOCK = {
  build: ['/*__BEGIN_' + 'BUILD__*/', '/*__END_' + 'BUILD__*/'],
  flow: ['/*__BEGIN_' + 'FLOW__*/', '/*__END_' + 'FLOW__*/'],
  palette: ['/*__BEGIN_' + 'PALETTE__*/', '/*__END_' + 'PALETTE__*/'],
};
const inner = (name) => {
  const [open, close] = BLOCK[name];
  const body = html.split(open)[1]?.split(close)[0];
  if (!body) throw new Error(`could not read the ${name} block from ${file} — delimiters intact?`);
  return body;
};

const buildDiagram = new Function(`${inner('build')}\nreturn buildDiagram;`)();
const d = buildDiagram();

let fail = 0;
const bad = (m) => { console.log(`  FAIL  ${m}`); fail++; };
const ok = (m) => console.log(`  ok    ${m}`);

console.log('=== diagram ===');
for (const l of d.lines) console.log(l.text.replace(/\s+$/, ''));
console.log('=== end ===\n');

/* 1 ── uniform width. A ragged grid means a box edge disagrees with its
        neighbour: the commonest way a hand-built diagram goes wrong, and the
        hardest to catch by eye. */
const widths = new Set(d.lines.map((l) => l.text.length));
if (widths.size !== 1) bad(`ragged grid, row widths: ${[...widths].join(', ')}`);
else ok(`uniform width: ${[...widths][0]} columns x ${d.lines.length} rows`);

/* 2 ── nothing outside the grid */
const inBounds = ([r, c]) => r >= 0 && r < d.lines.length && c >= 0 && c < d.W;
const allCells = [...d.journeys.flat(), ...d.busPath];
const oob = allCells.filter((p) => !inBounds(p));
if (oob.length) bad(`${oob.length} path cells out of bounds, e.g. ${JSON.stringify(oob[0])}`);
else ok(`${allCells.length} path cells, all inside the grid`);

/* 3 ── no packet over a letter. This is the check that earns its keep. The
        first draft put the NATS label on the bus line, so every bus packet
        travelled over the word naming the thesis's headline technology. */
const onText = allCells.filter(([r, c]) => /[A-Za-z0-9]/.test(d.lines[r]?.text[c] ?? ' '));
if (onText.length) {
  const uniq = [...new Set(onText.map(([r, c]) => `${r},${c}=${JSON.stringify(d.lines[r].text[c])}`))];
  bad(`${onText.length} path cells sit on a letter: ${uniq.slice(0, 12).join(' ')}`);
} else ok('no flow path crosses a text cell');

/* 4 ── contiguous paths: a jump means a waypoint was skipped */
let jumps = 0;
for (const path of [...d.journeys, d.busPath]) {
  for (let i = 1; i < path.length; i++) {
    const dr = Math.abs(path[i][0] - path[i - 1][0]);
    const dc = Math.abs(path[i][1] - path[i - 1][1]);
    if (dr + dc !== 1) jumps++;
  }
}
if (jumps) bad(`${jumps} non-adjacent steps in paths`);
else ok('all paths contiguous');

/* 5 ── all nine pairings, each spanning the core */
if (d.journeys.length !== 9) bad(`expected 9 journeys (3 in x 3 out), got ${d.journeys.length}`);
else {
  const lens = d.journeys.map((p) => p.length);
  ok(`9 journeys, ${Math.min(...lens)}..${Math.max(...lens)} cells each`);
}

const g = d.geo;
const bL = g.BND_C;
const bR = g.BND_C + g.BND_W - 1;
const starts = d.journeys.map((p) => p[0]);
const ends = d.journeys.map((p) => p[p.length - 1]);

const endpointProblems = [];
if (!starts.every(([, c]) => c === g.IN_C + g.IN_W - 1)) endpointProblems.push('a journey does not start at the inbound wall');
if (!ends.every(([, c]) => c === g.OUT_C)) endpointProblems.push('a journey does not end at the outbound wall');
if (!d.journeys.every((p) => p.some(([r, c]) => r === g.R_MAIN && c === bL))) endpointProblems.push('a journey never crosses the inbound boundary');
if (!d.journeys.every((p) => p.some(([r, c]) => r === g.R_MAIN && c === bR))) endpointProblems.push('a journey never crosses the outbound boundary');
if (endpointProblems.length) bad(endpointProblems.join('; '));
else ok('every journey starts at the field, crosses the core, ends at a consumer');

/* 6 ── the convergence is drawn, not asserted. Every journey must pass both
        spines on all three rows; if one skips a spine the diagram claims a
        fan-out it does not have. */
let spineOk = true;
for (const [name, spine] of [['inbound', g.SPINE_L], ['outbound', g.SPINE_R]]) {
  const users = d.journeys.filter((p) => p.some(([, c]) => c === spine));
  const rows = new Set(d.journeys.flat().filter(([, c]) => c === spine).map(([r]) => r));
  if (users.length !== 9) { bad(`only ${users.length}/9 journeys pass the ${name} spine`); spineOk = false; }
  else if (rows.size < 3) { bad(`${name} spine used on only ${rows.size} rows`); spineOk = false; }
  else ok(`${name} spine col ${spine}: 9/9 journeys across ${rows.size} rows`);
}
if (spineOk) {
  const startRows = new Set(starts.map(([r]) => r));
  const endRows = new Set(ends.map(([r]) => r));
  if (startRows.size !== 3) bad(`expected 3 distinct inbound endpoints, got ${startRows.size}`);
  else if (endRows.size !== 3) bad(`expected 3 distinct outbound endpoints, got ${endRows.size}`);
  else ok('3 inbound and 3 outbound endpoints, all reached');
}

/* 7 ── no undefined leaking into the markup. A "[object Object]" diagram is what
        the discarded first draft actually rendered, on every single row. */
if (d.lines.some((l) => /undefined|\[object/.test(l.html))) {
  bad('emitted HTML contains undefined or [object — ships as literal text on the page');
} else ok('markup clean');

/* 8 ── every role drawn has a rule, or that content renders unstyled */
const roles = [...new Set(d.lines.flatMap((l) => [...l.html.matchAll(/class="k-([a-z0-9]+)"/g)].map((m) => m[1])))].sort();
const roleless = roles.filter((r) => !new RegExp('\\.k-' + r + '\\s*\\{').test(html));
if (roleless.length) bad(`roles drawn with no CSS rule: ${roleless.join(', ')}`);
else ok(`all ${roles.length} roles styled: ${roles.join(' ')}`);

/* 9 ── exactly one source for colour. A hex literal outside the generated
        palette block means a hand-kept second copy of a palette, and a second
        copy is a second thing that can be wrong. This is the check that would
        have caught the Nord/Monochrome 12-digit hex bug on the day it was
        written instead of a week later. */
{
  const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
  const [pOpen, pClose] = BLOCK.palette;
  const i = css.indexOf(pOpen);
  const j = css.indexOf(pClose);
  if (i < 0 || j < 0) {
    bad('palette delimiters not found inside the <style> block');
  } else {
    const generated = css.slice(i, j);
    const handWritten = css.slice(0, i) + css.slice(j);
    const stray = handWritten.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    const themes = (generated.match(/\[data-theme=/g) ?? []).length;
    const hexes = generated.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    if (stray.length) bad(`hand-written CSS holds colour literals: ${[...new Set(stray)].join(', ')}`);
    else if (themes !== 10) bad(`expected 10 generated palettes, found ${themes}`);
    else {
      // every generated hex must be a length CSS actually accepts
      const badLen = hexes.filter((h) => ![3, 4, 6, 8].includes(h.length - 1));
      if (badLen.length) bad(`generated palette holds CSS-illegal hex: ${badLen.join(', ')}`);
      else ok(`${themes} palettes, ${hexes.length} tokens, all from tokens.css; 0 hand-written literals`);
    }
  }
}

/* 10 ── the flow contract. Packets are overlays, so the flow must never assign
         to the diagram element's own text — doing so strips every colour span
         on the first frame, which is exactly how the first draft lost its
         palette. Clearing the packet layer is fine and expected. */
{
  const flow = inner('flow');
  const problems = [];
  if (!/prefers-reduced-motion/.test(flow)) problems.push('does not read prefers-reduced-motion');
  if (!/visibilitychange/.test(flow)) problems.push('keeps animating in a hidden tab');
  if (/\bpre\s*\.\s*textContent\s*=/.test(flow)) {
    problems.push('assigns to pre.textContent — strips the colour spans on frame one');
  }
  if (!/transform/.test(flow)) problems.push('positions by something other than transform');
  if (problems.length) bad(`flow: ${problems.join('; ')}`);
  else ok(`flow: ${flow.split('\n').length} lines, overlays only, cancellable, pauses when hidden`);
}

/* 11 ── the page boots. Checks 1-10 run the extracted functions themselves, so
         they stay green even when nothing in the shipped page ever calls them
         — which is exactly how the diagram shipped as an empty box. Look
         outside the spliced blocks for the call that starts it. */
{
  const spliced = Object.values(BLOCK).reduce((h, [open, close]) => {
    const i = h.indexOf(open);
    const j = h.indexOf(close);
    return i < 0 || j < 0 ? h : h.slice(0, i) + h.slice(j + close.length);
  }, html);
  if (/__BOOT__/.test(spliced)) bad('an unreplaced __BOOT__ placeholder is still in the page');
  else if (!/\bstartFlow\(\s*buildDiagram\(\)\s*\)/.test(spliced)) {
    bad('nothing outside the spliced blocks calls startFlow(buildDiagram()) — the page renders empty');
  } else ok('page boots: startFlow(buildDiagram()) is called outside the generated blocks');
}

console.log(fail ? `\n${fail} FAILURE(S)` : '\nall checks passed');
process.exit(fail ? 1 : 0);
