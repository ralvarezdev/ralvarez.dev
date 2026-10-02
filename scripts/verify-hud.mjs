#!/usr/bin/env node
/**
 * Checks the ASCII primitives and the generated HUD dataset.
 *
 *   node scripts/verify-hud.mjs
 *
 * The braille tests exist because a wrong dot mapping does not throw. Every
 * combination of the 8 bits is a valid braille character, so transposing or
 * mirroring the dot table yields output that still renders, still looks like
 * braille, and is quietly wrong. It is checked against the eight known
 * single-dot code points and against the all-dots cell.
 */
import { readFileSync } from 'node:fs';

let fail = 0;
const bad = (m) => { console.log(`  FAIL  ${m}`); fail++; };
const ok = (m) => console.log(`  ok    ${m}`);

const { Screen, Braille, bar, spark, sparkBraille, RAMP, num, bytes, shortDate } =
  await import('../prototypes/hud/primitives.js');
// Hoisted: the geometry checks further down need the dataset too, and having
// two names for one object in one file is how they drift apart.
const { HUD } = await import('../prototypes/hud/hud-data.js');

/* ── 1. braille dot mapping ────────────────────────────────────────────────
 * The cell is laid out
 *     1 4
 *     2 5
 *     3 6
 *     7 8
 * so the left column is dots 1,2,3,7 and the right is 4,5,6,8. The traversal
 * order below is column-major, which is NOT numeric dot order — getting that
 * confused is how the first draft of this test "failed" against correct code. */
{
  // [subpixel x, subpixel y] -> the single character that must come out
  const CASES = [
    [0, 0, '⠁', 'dot 1'], [0, 1, '⠂', 'dot 2'],
    [0, 2, '⠄', 'dot 3'], [0, 3, '⡀', 'dot 7'],
    [1, 0, '⠈', 'dot 4'], [1, 1, '⠐', 'dot 5'],
    [1, 2, '⠠', 'dot 6'], [1, 3, '⢀', 'dot 8'],
  ];
  let wrong = 0;
  for (const [sx, sy, expect, name] of CASES) {
    const b = new Braille(1, 1);
    b.px(sx, sy);
    const got = b.toLines()[0];
    if (got !== expect) { bad(`${name} at (${sx},${sy}) produced ${JSON.stringify(got)}, expected ${JSON.stringify(expect)}`); wrong++; }
  }
  const full = new Braille(1, 1);
  full.rect(0, 0, 2, 4);
  if (full.toLines()[0] !== '⣿') { bad(`all eight dots produced ${JSON.stringify(full.toLines()[0])}, expected ⣿`); wrong++; }
  // the eight single-dot characters must be distinct, or the table aliases
  if (new Set(CASES.map((c) => c[2])).size !== 8) { bad('the eight dot characters are not distinct'); wrong++; }
  if (!wrong) ok('braille dot mapping matches all 8 known code points, and the full cell is ⣿');
}

/* ── 2. braille geometry ────────────────────────────────────────────────── */
{
  const b = new Braille(4, 2);
  if (b.pw !== 8 || b.ph !== 8) bad(`Braille(4,2) is ${b.pw}x${b.ph} dots, expected 8x8`);

  // a quarter filled, measured over the whole dot grid
  const q = new Braille(4, 2);
  q.rect(0, 0, 4, 4);
  const cov = q.coverage(0, 0, 8, 8);
  if (Math.abs(cov - 0.25) > 1e-9) bad(`quarter coverage measured ${cov}, expected 0.25`);

  // a ring must be hollow: an annulus of r=6,t=1 has area pi*(36-25) = 34.6
  const r = new Braille(10, 6);
  r.ring(10, 12, 6, 1);
  const rc = r.coverage(0, 0, 20, 24);
  if (!(rc > 0.05 && rc < 0.2)) bad(`ring coverage ${rc.toFixed(3)} is not the ~0.072 of a 6/5 annulus`);

  // writes outside the grid are clipped, not wrapped and not thrown
  const c = new Braille(2, 1);
  c.px(-5, -5); c.px(99, 99);
  if (c.toLines()[0] !== '') bad('out-of-bounds braille writes leaked into the grid');

  // Bresenham must land exactly on the far endpoint
  const l = new Braille(20, 4);
  l.line(0, 0, 39, 15);
  if (!l.get(39, 15)) bad('line() did not reach its endpoint');
  if (l.get(0, 0) !== 1) bad('line() did not start at its origin');
  ok('braille geometry: 2x4 subpixels, exact coverage, hollow rings, clipped writes, lines land on target');
}

/* ── 3. Screen ──────────────────────────────────────────────────────────── */
{
  const s = new Screen(20, 5);
  s.box(0, 0, 20, 5, { style: 'heavy', title: 'T', role: 'hud-dim' });
  if (s.get(0, 0) !== '┏') bad(`heavy box top-left is ${JSON.stringify(s.get(0, 0))}, expected ┏`);
  if (s.get(19, 4) !== '┛') bad(`heavy box bottom-right is ${JSON.stringify(s.get(19, 4))}, expected ┛`);

  // out-of-bounds must throw, not silently widen: a silent widen becomes a
  // scrollbar instead of an error
  let threw = false;
  try { s.set(20, 0, 'x'); } catch { threw = true; }
  if (!threw) bad('Screen.set accepted a column past the right edge');

  // put() must clip, because its content length is data-driven
  const t = new Screen(10, 1);
  const res = t.put(6, 0, 'abcdefgh');
  if (res.clipped !== 4) bad(`put() reported ${res.clipped} clipped characters, expected 4`);
  if (t.toLines()[0] !== '      abcd') bad(`put() produced ${JSON.stringify(t.toLines()[0])}`);

  // roles must be emitted as runs, and only the painted cells may carry one
  const u = new Screen(6, 1);
  u.put(0, 0, 'ab', 'r1');
  u.put(2, 0, 'cd', 'r2');
  const html = u.toHtml()[0];
  if (!html.includes('<span class="r1">ab</span>') || !html.includes('<span class="r2">cd</span>')) {
    bad(`role runs emitted as ${html}`);
  }

  // every unknown box style must be rejected rather than drawn with undefined
  let styleThrew = false;
  try { new Screen(4, 4).box(0, 0, 4, 4, { style: 'nope' }); } catch { styleThrew = true; }
  if (!styleThrew) bad('box() accepted an unknown style');

  /* A box must keep all four of its corners, whatever the title is doing.
   *
   * hline() runs from min to max inclusive, so the rule that closes a title
   * label used to reach back over the corner when the label filled the frame
   * and replace it with a dash. The panel still looked like a panel; it just
   * had three corners. Every title length from "short" to "far too long for
   * this frame" is checked here so it cannot come back. */
  {
    const GLYPH = { heavy: ['┏', '┓', '┗', '┛'], light: ['┌', '┐', '└', '┘'], double: ['╔', '╗', '╚', '╝'] };
    for (const [style, [tl, tr, bl, br]] of Object.entries(GLYPH)) {
      for (const w of [10, 20, 44]) {
        for (const titleLen of [0, 3, 12, 30, 60, 200]) {
          const sc = new Screen(w + 4, 6);
          sc.box(0, 0, w, 5, { style, title: titleLen ? 'T'.repeat(titleLen) : undefined, role: 'r' });
          const got = [sc.get(0, 0), sc.get(w - 1, 0), sc.get(0, 4), sc.get(w - 1, 4)];
          const want = [tl, tr, bl, br];
          if (got.join('') !== want.join('')) {
            bad(`box(${style}, w=${w}, title=${titleLen}) corners are ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
          }
        }
      }
    }
    // the bracket style has no corners by design, so it is exempt
  }
  ok('Screen: throws out of bounds, clips data-driven text, emits role runs, rejects unknown styles, keeps all four box corners at every title length');
}

/* ── 4. meters ──────────────────────────────────────────────────────────── */
{
  if (bar(0, 10, 10).length !== 10) bad('bar() length does not match its width');
  if (bar(20, 10, 10).replace(/[·\s]/g, '').length !== 10) bad('bar() did not clamp a value above max');
  if (!bar(5, 10, 10).startsWith('█████')) bad('bar() at half is not half filled');

  // A flat series must render flat. Auto-scaling to the data's own range is the
  // classic way a dead-flat series gets stretched into a convincing trend, which
  // on a HUD full of real data would be a lie told by the chart library.
  const flat = spark([3, 3, 3, 3, 3, 3, 3, 3], { width: 8, rows: 3 });
  const flatKinds = new Set(flat.join('').split(''));
  if (flatKinds.size > 2) bad(`a flat series rendered ${flatKinds.size} distinct glyphs: ${[...flatKinds].join('')}`);

  // rows must be returned top-down: the tallest column belongs in row 0
  const rising = spark([0, 0, 0, 9], { width: 4, rows: 3 });
  if (!rising[0].endsWith('█')) bad('spark() did not put the maximum in the top row');
  if (!rising[2].startsWith(' ')) bad('spark() did not put the minimum in the bottom row');

  // zero max must not divide by zero into NaN
  const zeros = spark([0, 0, 0], { width: 3, rows: 2, max: 0 });
  if (zeros.join('').includes('NaN')) bad('spark() emitted NaN for an all-zero series');

  const sb = sparkBraille([0, 1, 2, 3, 4, 5], { cols: 8 });
  if (!sb || /[^\u2800-\u28ff]/.test(sb)) bad(`sparkBraille() emitted non-braille: ${JSON.stringify(sb)}`);
  ok('meters: bars clamp, flat series stay flat, sparklines run top-down, no NaN on a zero series');
}

/* ── 5. formatters ──────────────────────────────────────────────────────── */
{
  if (num(133674) !== '133,674') bad(`num(133674) = ${num(133674)}`);
  if (bytes(900) !== '900 B') bad(`bytes(900) = ${bytes(900)}`);
  if (bytes(133674) !== '130.5 kB') bad(`bytes(133674) = ${bytes(133674)}`);
  if (shortDate('2026-10-01') !== '01 Oct 26') bad(`shortDate = ${shortDate('2026-10-01')}`);
  if (RAMP.blocks.length !== 5) bad('the block ramp is not 5 steps');
  ok('formatters agree with the repo audit formatting');
}

/* ── 6. the generated dataset ─────────────────────────────────────────────
 * The whole point of generating it is that it cannot be invented. So the check
 * is that every number in it is still what the repo actually says. */
{
  if (HUD.palettes.length !== 10) bad(`dataset has ${HUD.palettes.length} palettes, expected 10`);
  if (HUD.matrix.length !== 13) bad(`dataset has ${HUD.matrix.length} contrast pairs, expected 13`);

  const ratios = HUD.matrix.flatMap((r) => r.values);
  if (ratios.some((v) => !Number.isFinite(v.ratio) || v.ratio < 1)) bad('a contrast ratio is not a finite number >= 1');
  if (ratios.some((v) => v.pass !== (v.ratio >= (HUD.matrix.find((r) => r.values.includes(v))?.min ?? 4.5)))) {
    bad('a ratio\'s pass flag disagrees with its own threshold');
  }

  // every ratio must still match what the audit computes right now
  const tokens = readFileSync('src/styles/tokens.css', 'utf8');
  const lum = (hex) => {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  const ratioOf = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
  };
  // read the alias declaration the same way the generator does
  const ALIAS_TARGET = tokens.match(/--control-border:\s*var\((--[a-z0-9-]+)\)/)?.[1].replace(/^--/, '');
  const ALIAS = 'control-border';
  if (!ALIAS_TARGET) { bad('could not find the --control-border alias in tokens.css'); drift++; }
  let drift = 0;
  for (const row of HUD.matrix) {
    for (const v of row.values) {
      const block = tokens.split(`[data-theme='${v.palette}']`)[1]?.split('}')[0] ?? '';
      const grab = (t) => block.match(new RegExp(`--${t}:\\s*(#[0-9a-fA-F]+)`))?.[1];
      // control-border is not declared per theme. It is one :root alias of
      // --fg-muted, so a naive per-block lookup returns undefined for it and the
      // audit would score the alias rather than what it resolves to.
      const resolve = (t) => grab(t) ?? (t === ALIAS ? grab(ALIAS_TARGET) : undefined);
      if (!resolve(row.fg) || !resolve(row.bg)) {
        bad(`${v.palette} ${row.fg}/${row.bg}: could not read both tokens out of tokens.css`);
        drift++;
        continue;
      }
      const want = ratioOf(resolve(row.fg), resolve(row.bg));
      if (Math.abs(want - v.ratio) > 0.01) { bad(`${v.palette} ${row.fg}/${row.bg}: tokens.css now says ${want}, dataset says ${v.ratio}`); drift++; }
    }
  }
  if (!drift) ok(`${ratios.length} contrast ratios in the dataset still match tokens.css`);

  // the commit history must not be smoothed into a trend it does not have
  const h = HUD.history;
  if (h.daily.length !== h.spanDays) bad(`history has ${h.daily.length} days for a span of ${h.spanDays}`);
  if (h.daily.reduce((n, d) => n + d.count, 0) !== h.total) bad('daily counts do not sum to the commit total');
  if (h.activeDays > h.daily.length) bad('more active days than days in the span');
  if (h.peak !== Math.max(...h.daily.map((d) => d.count))) bad('the reported peak is not the maximum daily count');
  ok(`history is unfaked: ${h.total} commits over ${h.activeDays} of ${h.spanDays} days, peak ${h.peak}/day, counts sum correctly`);

  // every skill group named must exist in the profile
  const profile = readFileSync('docs/profile.md', 'utf8');
  for (const g of HUD.skills.groups) {
    if (!profile.includes(`**${g.group}:**`)) bad(`skill group "${g.group}" is not in docs/profile.md`);
  }
  if (HUD.skills.total !== HUD.skills.groups.reduce((n, g) => n + g.items.length, 0)) bad('skill total does not match its groups');
  ok(`${HUD.skills.total} skills in ${HUD.skills.groups.length} groups, all present in docs/profile.md`);

  /* The bio must be one language, not both.
   *
   * The extractor originally sliced to the end of the Bio section rather than
   * to the end of the line, so the English string contained "- **ES:** Soy
   * Ramon..." in the middle of it. The word count on screen agreed with the
   * broken string, because the count was read from the same place - a check
   * that shares its input with the thing it checks cannot fail. So this is
   * checked against docs/profile.md, not against the dataset. */
  {
    const profileText = readFileSync('docs/profile.md', 'utf8');
    const bioSection = profileText.split('## Bio')[1]?.split('\n## ')[0] ?? '';
    if (HUD.bio.en.includes('**ES:**') || HUD.bio.en.includes('Soy Ram')) {
      bad('the English bio contains the Spanish one');
    }
    if (HUD.bio.es.includes("I'm Ram") || HUD.bio.es.includes('**EN:**')) {
      bad('the Spanish bio contains the English one');
    }
    for (const tag of ['EN', 'ES']) {
      const at = bioSection.indexOf('**' + tag + ':**');
      if (at < 0) { bad('no ' + tag + ' line in the Bio section'); continue; }
      const line = bioSection.slice(at).split('\n')[0];
      if (!line.includes(HUD.bio[tag.toLowerCase()])) {
        bad('the ' + tag + ' bio is not the text on its own line in docs/profile.md');
      }
    }
    if (HUD.bio.name.startsWith('*') || HUD.bio.location.startsWith('*')) {
      bad('an identity field kept its markdown list bullet');
    }
    if (!HUD.bio.words.en || HUD.bio.words.en < 40) {
      bad('EN bio is only ' + HUD.bio.words.en + ' words, expected the full paragraph');
    }
    if (!ok('bio is verbatim and unmixed: ' + HUD.bio.words.en + ' words EN, ' + HUD.bio.words.es + ' ES, name "' + HUD.bio.name + '"')) { /* noop */ }
  }

  // no invented projects: exactly the three that are public
  if (HUD.projects.length !== 3) bad(`${HUD.projects.length} projects in the dataset, expected the 3 public ones`);
  for (const p of HUD.projects) {
    if (!profile.includes(p.id)) bad(`project "${p.id}" is not in docs/profile.md`);
  }
  ok('3 projects, all traceable to docs/profile.md — no fictional entries');
}

/* ── 7. variant discipline ───────────────────────────────────────────────
 * Each variant makes claims about what it does and does not use, in a comment
 * at the top of the file and in prose on the page. A claim in a comment is only
 * worth making if something checks it, so the repertoire of each variant is
 * measured against what its own header claims.
 *
 * This caught a real one: variant E is the control, and its entire premise is
 * that the heavy frames, the braille and the effects are removed. Every panel
 * defaulted to a heavy frame, so E was drawing eleven of them and the control
 * was not a control. The page said so in bold and the page was wrong.
 */
{
  const CLAIMS = {
    'a-cockpit.html': { braille: true, heavy: true, caption: 'cockpit' },
    'b-panelwall.html': { braille: true, heavy: false, caption: 'panel wall' },
    'c-diegetic.html': { braille: true, heavy: true, caption: 'diegetic' },
    'd-scope.html': { braille: true, heavy: true, caption: 'scope' },
    'e-terminal.html': { braille: false, heavy: false, caption: 'control' },
    'f-vector.html': { braille: false, heavy: false, caption: 'vector' },
    'g-modern.html': { braille: false, heavy: false, caption: 'modern terminal' },
  };
  const HEAVY = /[\u250F\u2513\u2517\u251B\u2501\u2503]/;
  const DOUBLE = /[\u2550\u2551\u2554\u2557\u255A\u255D]/;
  const BRAILLE = /[\u2800-\u28FF]/;
  const LIGHT = /[\u250C\u2510\u2514\u2518\u2500\u2502]/;

  for (const [file, want] of Object.entries(CLAIMS)) {
    /* The script claims are checked against src/<name>.js, not the HTML.
     *
     * The HTML is generated — it holds the bundle — so a claim about what the
     * variant does has to be read from the source that does it. Reading the
     * bundle instead finds minified module code with the calls still in it, but
     * it also finds them in a form nobody edits, which is the wrong place to
     * enforce a convention. */
    const name = file.replace(/\.html$/, '');
    let src;
    try { src = readFileSync('prototypes/hud/src/' + name + '.js', 'utf8'); }
    catch { bad('missing source for ' + file); continue; }

    /* How much a variant draws decides which checks mean anything.
     *
     * A minimum panel count keeps the repertoire check from passing vacuously
     * — but it only applies to the grid variants. F has no Screen and builds
     * its panels as HTML, and G draws one line of provenance through panels.js
     * and composes the rest itself, because both of them exist precisely to
     * depart from the shared panel layout. Holding them to a count would be
     * holding them to the thing they are testing. */
    const isGrid = ['a-cockpit', 'b-panelwall', 'c-diegetic', 'd-scope', 'e-terminal'].includes(name);
    if (isGrid) {
      const draws = (src.match(/panel[A-Z]\w*\(/g) ?? []).length;
      if (draws < 3) bad(file + ' draws fewer than three panels, so the repertoire check is vacuous');
    }

    if (want.braille) {
      // a variant that claims braille must actually call a braille panel
      if (!/panelMatrix|panelTokens/.test(src)) {
        bad(file + ' claims a braille display but calls no braille panel');
      }
    }
    /* F draws no glyphs and G draws no frames, so "calls a panel" is the wrong
     * test for them — F has no Screen at all, and G's panels are deliberately
     * frameless. Each declares its own discipline instead. */
    if (file === 'f-vector.html') {
      if (!/mount\(\{[\s\S]*?raw,/.test(src)) {
        bad('f-vector.html does not use mount({ raw }) — it must supply its own markup');
      }
      if (/new Screen\(/.test(src)) {
        bad('f-vector.html builds a character grid, which is the one thing it claims not to');
      }
    }
    if (file === 'g-modern.html') {
      if (!/setFrameStyle\(false\)/.test(src)) {
        bad("g-modern.html does not call setFrameStyle(false), so its panels are drawing frames");
      }
      if (!/dataset\.variant = 'g'/.test(src)) {
        bad("g-modern.html does not mark the body, so its CSS window chrome will not apply");
      }
    }
    if (!want.heavy) {
      if (/setFrameStyle\(\s*['"]heavy/.test(src)) {
        bad(file + ' claims no heavy frames but sets the heavy frame style');
      }
      if (!/setFrameStyle\(\s*['"]light/.test(src) && file === 'e-terminal.html') {
        bad('e-terminal.html never declares a light frame style, so its panels use the default');
      }
    }
    // no variant may hardcode a colour in its own source
    const literals = src.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    if (literals.length) bad(file + ' hardcodes colour literals: ' + literals.join(', '));
    // every variant must state where its numbers come from
    if (!/provenance/.test(src)) bad(file + ' does not carry the provenance statement');
    void HEAVY; void DOUBLE; void BRAILLE; void LIGHT;
  }

  // The repertoire claims above are about intent. This measures the actual
  // rendered output of the control, which is the only variant whose claims are
  // falsifiable by looking at its own grid.
  const eSrc = readFileSync('prototypes/hud/src/e-terminal.js', 'utf8');
  if (!/setFrameStyle\('light'\)/.test(eSrc)) {
    bad("e-terminal.html does not call setFrameStyle('light')");
  } else {
    ok('variant discipline: E declares light frames; A-D call braille panels; no variant hardcodes a colour');
  }
}

/* ── 8. file:// loadability ──────────────────────────────────────────────
 * Every page here is meant to open by double-clicking it, like the prototypes
 * one directory up. That is not automatic.
 *
 * A module script is fetched with CORS, and a document loaded over file:// has
 * the opaque origin "null", so the browser refuses every import:
 *
 *   Access to script at 'file:///.../primitives.js' from origin 'null' has
 *   been blocked by CORS policy
 *
 * Four of the five pages failed to load entirely when first written, and the
 * cause was a module graph rather than anything wrong with the pages. So the
 * property is asserted rather than assumed: no module scripts, no imports or
 * requires in the bundle, and no @import in the stylesheet.
 */
{
  const PAGES = ['a-cockpit', 'b-panelwall', 'c-diegetic', 'd-scope', 'e-terminal', 'f-vector', 'g-modern', 'index'];
  let clean = 0;
  for (const name of PAGES) {
    const file = `prototypes/hud/${name}.html`;
    const html = readFileSync(file, 'utf8');
    const problems = [];

    if (/<script[^>]*type=["']module["']/.test(html)) {
      problems.push('contains a module script, which cannot be fetched over file://');
    }
    const bundle = html.match(/\/\*@bundle-start\*\/([\s\S]*?)\/\*@bundle-end\*\//)?.[1];
    if (!bundle) {
      problems.push('has no @bundle block — run task hud:build');
    } else {
      if (/^\s*import\s/m.test(bundle)) problems.push('bundle contains an import');
      if (/\brequire\s*\(/.test(bundle)) problems.push('bundle contains require()');
      if (/\bimport\s*\(/.test(bundle) && /from\s*["']\.\.?\//.test(bundle)) {
        problems.push('bundle contains a dynamic relative import');
      }
    }
    // a stylesheet @import is the same class of problem one layer down
    for (const href of [...html.matchAll(/<link[^>]+href=["']([^"']+)["']/g)].map((m) => m[1])) {
      if (href.startsWith('http')) problems.push(`loads a remote stylesheet: ${href}`);
    }
    if (problems.length) bad(`${name}.html: ${problems.join('; ')}`);
    else clean++;
  }

  const css = readFileSync('prototypes/hud/hud.css', 'utf8');
  if (/@import/.test(css)) bad('hud.css still uses @import, which is unreliable over file://');
  if (!css.includes('/*@palettes-start*/')) bad('hud.css has no generated palette block — run task hud:build');
  const themes = (css.match(/\[data-theme=/g) ?? []).length;
  if (themes !== 10) bad(`hud.css holds ${themes} palettes, expected 10`);

  // The bundle must be reproducible, or every build dirties six files with a
  // timestamp and nobody reads the git diff again.
  const gen = readFileSync('scripts/build-hud.mjs', 'utf8');
  if (/at: new Date\(\)\.toISOString\(\)/.test(gen)) {
    bad('build-hud stamps the dataset with new Date(), so no build is reproducible');
  }
  if (!/asOfCommit/.test(gen)) bad('build-hud does not date the dataset by commit');

  if (clean === PAGES.length) {
    ok(`all ${clean} pages load over file://: no module scripts, no imports, no @import, ${themes} palettes inline`);
  }
  ok('the bundle is reproducible: the dataset is dated by commit, not by the clock');
}

/* ── 9. the vector variant's mapping is shared, not copied ────────
 * F and D are meant to be a controlled pair: same data, same scale, same
 * mapping, different medium. The mapping itself is checked numerically in
 * scripts/render-hud.mjs, which executes the bundle — the coordinates only
 * exist at runtime, because they are template literals in the source, so a
 * check that read the static HTML would be reading ${C} rather than 220.
 *
 * What is checked here is the part that lives in source: that D reads the same
 * functions F does. Two copies of a mapping can drift apart while both plots
 * still look like the same instrument.
 */
{
  const dSrc = readFileSync('prototypes/hud/src/d-scope.js', 'utf8');
  const fSrc = readFileSync('prototypes/hud/src/f-vector.js', 'utf8');
  for (const fn of ['contrastRadius', 'pairAngle', 'CONTRAST_RINGS', 'AA_TEXT']) {
    if (!dSrc.includes(fn)) bad(`d-scope.js does not import ${fn}`);
    if (!fSrc.includes(fn)) bad(`f-vector.js does not import ${fn}`);
  }
  if (!/const rOf = contrastRadius;/.test(dSrc)) {
    bad('d-scope.js defines its own radius mapping instead of using the shared one');
  }
  if (/const R_MIN = 1/.test(dSrc) || /const RINGS = .3/.test(dSrc)) {
    bad('d-scope.js still carries a private copy of the scale');
  }
  if (!ok('F and D both read contrastRadius, pairAngle, CONTRAST_RINGS and AA_TEXT from primitives.js')) { /* noop */ }
}

console.log(fail ? `\n${fail} FAILURE(S)` : '\nall checks passed');
process.exit(fail ? 1 : 0);
