#!/usr/bin/env node
/**
 * Renders a HUD variant headlessly and prints the character grid.
 *
 *   node scripts/render-hud.mjs a-cockpit.html
 *   node scripts/render-hud.mjs --all
 *
 * No browser is attached to this session, so this stands in for one. It is not a
 * screenshot substitute and does not pretend to be: it proves the grid is
 * aligned, that nothing is clipped, that the panels landed in the cells the
 * layout intended, and that Screen.toHtml() emits what it claims. It cannot
 * tell you whether any of it is legible at 12px on a laptop, which is the
 * judgement that actually matters and the one that has been missing from every
 * prototype in this repository so far.
 *
 * It captures document.body.innerHTML rather than re-deriving the Screen, so it
 * exercises the same path the browser takes: panels -> Screen -> run-split HTML
 * -> markup. Anything that breaks the spans breaks here too.
 *
 * It runs the inlined bundle, which is the artifact a reader opens. Checking the
 * module source instead would be checking something no browser loads.
 */
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const DIR = 'prototypes/hud';
const args = process.argv.slice(2);
const all = args.includes('--all');
const names = all
  ? readFileSync(`${DIR}/index.html`, 'utf8')
    .match(/href="([a-g]-[a-z-]+\.html)"/g)
    .map((m) => m.match(/href="([^"]+)"/)[1])
  : args.filter((a) => !a.startsWith('--'));

if (!names.length) {
  console.error('usage: node scripts/render-hud.mjs <variant.html> | --all');
  process.exit(1);
}

/* Elements a variant built with createElement and handed to mount() separately
 * from the grid. Module-level because the reader below is outside the shim. */
let made = [];

/* A DOM shim just large enough for runtime.js. It records the markup the page
 * would have received, which is the thing worth inspecting. */
function installDom() {
  made = [];
  const captured = { html: '' };
  // The stub is returned both by getElementById and by createElement, so it
  // needs the full element surface: mount() appends a second element into the
  // scroll container, and a stub without appendChild fails there.
  const stub = () => {
    const n = {
      children: [],
      dataset: {},
      disabled: false,
      _t: '',
      attrs: {},
      addEventListener() {},
      setAttribute(k, v) { this.attrs[k] = v; },
      getAttribute(k) { return this.attrs[k]; },
      appendChild(c) { this.children.push(c); return c; },
      prepend(c) { this.children.unshift(c); return c; },
      removeChild(c) { this.children = this.children.filter((x) => x !== c); return c; },
      get textContent() { return this._t; },
      set textContent(v) { this._t = String(v); },
    };
    return n;
  };
  // body needs a dataset as well as innerHTML: runtime.js writes the effects
  // flag to document.body.dataset, and a shim without one fails on the first
  // line of mount() for a reason that has nothing to do with the variant
  // A variant may build an element and hand it to mount() separately from the
  // grid, which the scope does. The shim has to be able to create elements and
  // remember them, or the variant throws before it draws anything.
  const body = {
    dataset: {},
    children: made,
    set innerHTML(v) { captured.html = v; },
    get innerHTML() { return captured.html; },
  };
  globalThis.document = {
    body,
    createElement(tag) {
      const n = stub();
      n.tagName = tag;
      n._id = '';
      n.setAttribute = (k, v) => { n[k] = v; };
      made.push(n);
      return n;
    },
    get body_() { return captured; },
    get documentElement() { return { dataset: {} }; },
    getElementById: () => stub(),
    addEventListener() {},
  };
  // A variant may branch on reduced motion. Defaulting it to "no" renders the
  // animated path, which is the one with more code in it and so the one worth
  // exercising. The reduced path is checked separately by verify-hud.mjs.
  globalThis.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {} });
  /* requestAnimationFrame delivers a few frames synchronously, then goes quiet.
   *
   * Returning a handle and never calling back left every animated variant with
   * an empty canvas, which looked like a bug in the variant rather than in the
   * shim. But calling back synchronously forever overflows the stack, because a
   * frame loop re-registers itself from inside the callback. Three frames is
   * enough to prove the loop runs and to leave the canvas in the state a reader
   * would see on load. */
  let frameTime = 0;
  let budget = 3;
  globalThis.requestAnimationFrame = (cb) => {
    if (budget-- <= 0) return 0;
    cb((frameTime += 16));
    return 1;
  };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.performance = { now: () => 0 };
  globalThis.setInterval = () => 0;
  globalThis.clearInterval = () => {};
  globalThis.addEventListener = () => {};
  globalThis.location = { pathname: '/prototypes/hud/x.html' };
  return captured;
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)));
}

/* ── geometric check for a vector instrument ──────────────────────────────
 * Checked here rather than in verify-hud.mjs because the coordinates only exist
 * after the bundle runs: they are template literals in the source, so the static
 * HTML still contains the text "${C}" rather than 220. Reading the file would
 * be checking a string, not a drawing.
 *
 * This is also a stronger test than inspecting a character grid as text. A grid
 * can only be read and eyeballed; a circle either has its centre inside the
 * viewBox or it does not, and either sits where the shared mapping says or it
 * does not.
 */
const { contrastRadius, pairAngle, CONTRAST_RINGS, AA_TEXT } =
  await import('../prototypes/hud/primitives.js');
const { HUD } = await import('../prototypes/hud/hud-data.js');

let scopeFails = 0;
let scopeName = '';
const scopeBad = (m) => { console.log(`  FAIL  ${scopeName}: ${m}`); scopeFails++; failures++; };

function checkScope(name, svg) {
  scopeName = name;
  const SZ = 440, C = SZ / 2, RIM = 186;

  /* Count the blips, not anything whose class merely starts with "blip". The
   * pattern /class="blip/ also matched the <g class="blips"> wrapper and
   * reported 131 blips for 130 ratios. */
  const blips = [...svg.matchAll(/<circle class="blip[^"]*" cx="([-\d.]+)" cy="([-\d.]+)"/g)]
    .map((m) => [+m[1], +m[2]]);
  const expected = HUD.matrix.length * HUD.palettes.length;
  if (blips.length !== expected) {
    scopeBad(`plots ${blips.length} blips, expected ${expected} (${HUD.matrix.length} pairs x ${HUD.palettes.length} palettes)`);
  }

  const outside = blips.filter(([x, y]) => x < 0 || y < 0 || x > SZ || y > SZ);
  if (outside.length) scopeBad(`${outside.length} blips fall outside the 440x440 viewBox`);
  if (blips.length && Math.max(...blips.map(([x, y]) => Math.hypot(x - C, y - C))) > RIM) {
    scopeBad('a blip is drawn beyond the rim');
  }

  /* Every dot must be where the shared mapping puts it. Recomputed here from
   * primitives.js rather than read out of the variant, so a variant that
   * drifted from the scale would be caught. */
  let drift = 0, worst = 0;
  HUD.matrix.forEach((row, ri) => {
    row.values.forEach((v, pi) => {
      const a = pairAngle(ri, HUD.matrix.length) + ((pi / (HUD.palettes.length - 1)) - 0.5) * 0.10;
      const rad = contrastRadius(v.ratio) * RIM;
      const want = [C + Math.cos(a) * rad, C + Math.sin(a) * rad];
      const at = blips[ri * HUD.palettes.length + pi];
      if (!at) return;
      const d = Math.max(Math.abs(want[0] - at[0]), Math.abs(want[1] - at[1]));
      worst = Math.max(worst, d);
      if (d > 0.02) drift++;
    });
  });
  if (drift) scopeBad(`${drift} blips are more than 0.02 units from the shared mapping`);
  else if (blips.length) {
    console.log(`  ok    ${name}: all ${blips.length} blips on the shared mapping, worst deviation ${worst.toFixed(3)} units`);
  }

  const radii = [...svg.matchAll(/<circle class="ring[^"]*" cx="220" cy="220" r="([\d.]+)"/g)].map((m) => +m[1]);
  if (radii.length !== CONTRAST_RINGS.length) {
    scopeBad(`draws ${radii.length} rings, expected ${CONTRAST_RINGS.length}`);
  } else {
    for (let i = 1; i < radii.length; i++) {
      if (radii[i] <= radii[i - 1]) scopeBad(`ring radii not increasing: ${radii.join(', ')}`);
    }
    const want = CONTRAST_RINGS.map((r) => +(contrastRadius(r) * RIM).toFixed(2));
    const off = radii.filter((r, i) => Math.abs(r - want[i]) > 0.02);
    if (off.length) scopeBad(`ring radii ${radii.join(', ')} != shared scale ${want.join(', ')}`);
    if (!/class="ring ring--aa"/.test(svg)) scopeBad(`the ${AA_TEXT}:1 ring is not the one marked heavy`);
    else console.log(`  ok    ${name}: ${radii.length} rings at ${radii.join(', ')} units, ${AA_TEXT}:1 heavy`);
  }

  const spokes = (svg.match(/class="spoke"/g) ?? []).length;
  if (spokes !== HUD.matrix.length) scopeBad(`${spokes} spokes, expected one per pair`);

  /* The page's claim is that no character draws any measurement. <title>
   * elements are excluded: they are text for assistive technology, not marks. */
  const ink = svg.replace(/<title>[\s\S]*?<\/title>/g, '');
  if (/[\u2800-\u28ff\u2588-\u259f\u2500-\u257f]/.test(ink)) {
    scopeBad('the scope contains a glyph character, so something is drawn with a character');
  } else {
    console.log(`  ok    ${name}: no glyph characters in the scope — every mark is vector geometry`);
  }
  console.log(`  ── ${name}: ${(svg.length / 1024).toFixed(1)} kB of markup, no character grid`);
}

let failures = 0;

for (const name of names) {
  const file = `${DIR}/${name}`;
  const html = readFileSync(file, 'utf8');

  /* The bundled block, not the module source.
   *
   * This used to extract <script type="module"> and write it back into
   * prototypes/hud/ so its relative imports would resolve, which meant it was
   * checking source that no browser ever loads — the pages ship as inlined
   * bundles, because a module script cannot be fetched over file:// at all.
   * Verifying the artifact that actually opens is the whole point. */
  const m = html.match(/\/\*@bundle-start\*\/([\s\S]*?)\/\*@bundle-end\*\//);
  if (!m) {
    console.error(`${name}: no @bundle block — run task hud:build`);
    failures++;
    continue;
  }
  const script = m[1];
  if (/^\s*import\s/m.test(script)) {
    console.error(`${name}: the bundle still contains an import, so it cannot load over file://`);
    failures++;
    continue;
  }
  const tmp = `${DIR}/.render-${name.replace(/\W/g, '_')}.mjs`;
  writeFileSync(tmp, script);

  const captured = installDom();
  try {
    await import(pathToFileURL(resolve(tmp)).href);
  } catch (err) {
    console.error(`${name}: threw during render — ${err.message}`);
    failures++;
    unlinkSync(tmp);
    continue;
  }
  unlinkSync(tmp);

  // the scope, if the variant built one, is part of what it rendered
  for (const n of made) {
    if (n.id === 'scope' && typeof n.textContent === 'string' && n.textContent) {
      captured.scope = n.textContent;
    }
  }
  if (captured.scope) {
    console.log('  ── scope ' + captured.scope.split('\n')[0].length + ' cols x ' + captured.scope.split('\n').length + ' rows (braille)');
  }
  const pre = captured.html.match(/<pre class="hud-canvas"[^>]*>([\s\S]*?)<\/pre>/);
  if (!pre) {
    /* A variant that draws no character grid at all.
     *
     * The vector variant supplies its own markup, so there is no canvas to
     * print and no grid to check for ragged rows. Demanding one would be
     * insisting it pretend to be something it is not. Its geometry is checked
     * properly instead, numerically, in verify-hud.mjs — which is the stronger
     * test anyway, since a character grid can only be inspected as text. */
    if (captured.html.includes('class="scope"')) {
      const svg = captured.html.match(/<svg class="scope"[\s\S]*?<\/svg>/);
      if (!svg) { console.error(`${name}: raw variant with no scope`); failures++; continue; }
      checkScope(name, svg[0]);
      continue;
    }
    console.error(`${name}: mount() produced neither a canvas nor a recognised raw layout`);
    failures++;
    continue;
  }
  const grid = stripTags(pre[1]).split('\n');

  /* ── repertoire claims, measured on the grid itself ─────────────────────
   *
   * Variants E and G each state on the page what they do not use, and each
   * claim is checked here rather than trusted. This exists because measuring
   * the wrong string first reported G as containing box-drawing: the sample
   * included the harness's own title rule and its own summary line, which are
   * U+2550 and U+2500 respectively. The page was right and the measurement was
   * wrong, which is the comfortable direction to be wrong in and still not a
   * reason to skip the check.
   */
  const ink = grid.join('\n');
  const has = (re) => re.test(ink);
  const repertoire = {
    'e-terminal': [
      ['braille', /[\u2800-\u28ff]/, false],
      ['heavy frames', /[\u250f\u2513\u2517\u251b\u2501\u2503]/, false],
    ],
    'g-modern': [
      ['box-drawing of any kind', /[\u2500-\u257f]/, false],
    ],
  }[name.replace(/\.html$/, '')];
  if (repertoire) {
    let clean = true;
    for (const [what, re, want] of repertoire) {
      const got = has(re);
      if (got !== want) {
        console.log(`  FAIL  ${name}: claims no ${what}, and the grid ${got ? 'has' : 'lacks'} it`);
        failures++; clean = false;
      }
    }
    if (clean) {
      console.log(`  ok    ${name}: holds its claim — ` +
        repertoire.map(([what]) => `no ${what}`).join(', ') + ' in the rendered grid');
    }
  }

  // The grid size is declared in src/<name>.js, not in the HTML — the HTML holds
  // the bundle. Reading the HTML for it reported "declared n/a" and quietly
  // stopped checking that a grid fits the box it declares.
  let declared = null;
  try {
    declared = readFileSync(`${DIR}/src/${name.replace(/\.html$/, '')}.js`, 'utf8')
      .match(/const W = (\d+), H = (\d+);/);
  } catch { /* a variant with no source of its own */ }
  const title = (html.match(/<title>([^<]+)<\/title>/) ?? [])[1] ?? name;
  console.log(`\n${'═'.repeat(Math.max(0, grid[0]?.length ?? 0))}`);
  console.log(`  ${title}`);
  console.log('═'.repeat(Math.max(0, grid[0]?.length ?? 0)));
  console.log(grid.map((l) => l.replace(/\s+$/, '')).join('\n'));

  // ── checks on the rendered output ─────────────────────────────────────
  const widths = grid.map((l) => l.length);
  const maxW = Math.max(...widths);
  if (declared && maxW > Number(declared[1])) {
    console.error(`  FAIL  grid is ${maxW} wide but W was declared ${declared[1]}`);
    failures++;
  }
  if (declared && grid.length > Number(declared[2])) {
    console.error(`  FAIL  grid is ${grid.length} rows but H was declared ${declared[2]}`);
    failures++;
  }
  // An unpaired box corner is the signature of a panel drawn one cell past its
  // own rectangle, which Screen.set would normally have thrown for. Counting
  // them means a panel that silently overflows cannot pass as fine.
  const corners = grid.join('').match(/[╔╗╚╝┏┓┗┛]/g) ?? [];
  if (corners.length % 4 !== 0) {
    console.error(`  FAIL  ${corners.length} box corners, not a multiple of four — a panel overflowed its rectangle`);
    failures++;
  }

  // the three ways a generated grid goes wrong, all of which have happened in
  // this repository at some point
  const flat = grid.join('\n');
  if (/undefined/.test(flat)) { console.error('  FAIL  grid contains the word undefined'); failures++; }
  if (/NaN/.test(flat)) { console.error('  FAIL  grid contains NaN'); failures++; }
  if (/\[object/.test(flat)) { console.error('  FAIL  grid contains [object'); failures++; }

  const nonEmpty = grid.filter((l) => l.trim().length).length;
  console.log(`  ── ${maxW} cols x ${grid.length} rows (declared ${declared ? declared[1] + 'x' + declared[2] : 'n/a'}), ${nonEmpty} non-empty, ${pre[1].split('<span').length - 1} spans`);
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nall variants rendered');
process.exit(failures ? 1 : 0);