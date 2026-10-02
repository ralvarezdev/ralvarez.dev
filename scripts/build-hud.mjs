#!/usr/bin/env node
/**
 * Generates prototypes/hud/hud-data.js — the entire dataset behind the cyberpunk
 * HUD prototypes.
 *
 * WHY THIS EXISTS. A HUD is fake telemetry by nature: the genre's whole grammar
 * is invented readouts on invented instruments. This repo has spent weeks
 * removing invented content — 26 fictional projects, a fake 60+ stars stat, four
 * articles that were never written. Generating a wall of plausible numbers
 * would be the same error in a new costume, and it would be harder to spot,
 * because a HUD looks like it is supposed to contain numbers.
 *
 * So the rule for these prototypes is: every value is read from this repository
 * at build time, and every label names something that exists. The chrome is
 * cyberpunk; the contents are not invented. Where a real dataset is too sparse
 * to fill a panel, the panel is smaller rather than padded out.
 *
 * The one genuinely sparse dataset is commit history — 23 commits across five
 * active days. It is included anyway, unfaked. A mostly-flat line with one
 * spike is the truth about this repository, and smoothing it into a steady
 * upward trend would be the exact fabrication being avoided.
 *
 *   node scripts/build-hud.mjs
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const TOKENS = 'src/styles/tokens.css';
const PROFILE = 'docs/profile.md';
const OUT = 'prototypes/hud/hud-data.js';
const OUT_CSS = 'prototypes/hud/hud-palettes.css';

/* ── colour maths: WCAG 2.x relative luminance and contrast ratio ────────── */
const srgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
};
const luminance = (hex) => srgb(hex)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/* ── tokens ─────────────────────────────────────────────────────────────── */
const CONTRACT = ['bg', 'bg-elev', 'bg-elev2', 'border', 'fg', 'fg-muted',
  'fg-faint', 'accent', 'accent-2', 'accent-3', 'success', 'warn', 'danger'];

const tokenSrc = readFileSync(TOKENS, 'utf8');
const blocks = [...tokenSrc.matchAll(/\[data-theme='([a-z0-9-]+)'\]\s*\{([^}]*)\}/g)];
if (blocks.length !== 10) throw new Error(`expected 10 palettes, found ${blocks.length}`);

const CINEMATIC = new Set(['blade-runner', 'synthwave', 'cyberpunk-2077']);
const LABEL = {
  'tokyo-night': 'Tokyo Night', 'catppuccin-mocha': 'Catppuccin Mocha', nord: 'Nord',
  dracula: 'Dracula', 'gruvbox-dark': 'Gruvbox Dark', monochrome: 'Monochrome',
  'everforest-dark': 'Everforest Dark', 'blade-runner': 'Blade Runner 2049',
  synthwave: 'Synthwave', 'cyberpunk-2077': 'Cyberpunk 2077',
};

const palettes = blocks.map(([, name, body]) => {
  const found = Object.fromEntries([...body.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)]
    .map(([, k, v]) => [k.replace(/^--/, ''), v]));
  const missing = CONTRACT.filter((t) => !found[t] && t !== 'control-border');
  if (missing.length) throw new Error(`${name} is missing ${missing.join(', ')}`);
  return { name, label: LABEL[name] ?? name, group: CINEMATIC.has(name) ? 'cinematic' : 'editor', tokens: found };
});

// control-border is declared once at :root as an alias of --fg-muted
const aliasRaw = tokenSrc.match(/--control-border:\s*var\((--[a-z0-9-]+)\)/);
if (!aliasRaw) throw new Error('--control-border alias not found in tokens.css');
const ALIAS_OF = aliasRaw[1].replace(/^--/, '');
for (const p of palettes) p.tokens['control-border'] = p.tokens[ALIAS_OF];

/* ── the contrast matrix ─────────────────────────────────────────────────
 * The same pairs the audit checks, at the same thresholds, so the HUD and the
 * audit can never disagree about what passes. The pairs are declared once, here,
 * and the audit's own output is diffed against these numbers at the end. */
const TEXT_MIN = 4.5;
const GRAPHIC_MIN = 3;
const PAIRS = [
  ['fg', 'bg', 'text', TEXT_MIN],
  ['fg', 'bg-elev', 'text', TEXT_MIN],
  ['fg-muted', 'bg', 'text', TEXT_MIN],
  ['fg-muted', 'bg-elev', 'text', TEXT_MIN],
  ['accent', 'bg', 'text', TEXT_MIN],
  ['accent-2', 'bg', 'text', TEXT_MIN],
  ['accent-3', 'bg', 'text', TEXT_MIN],
  ['accent-3', 'bg-elev', 'text', TEXT_MIN],
  ['bg', 'accent', 'inverted', TEXT_MIN],
  ['bg', 'accent-2', 'inverted', TEXT_MIN],
  ['bg', 'success', 'inverted', TEXT_MIN],
  ['accent', 'bg', 'graphic', GRAPHIC_MIN],
  ['control-border', 'bg', 'graphic', GRAPHIC_MIN],
];

const matrix = PAIRS.map(([fg, bg, kind, min]) => ({
  fg, bg, kind, min,
  label: `${fg} on ${bg}`,
  values: palettes.map((p) => {
    const ratio = contrast(p.tokens[fg], p.tokens[bg]);
    return { palette: p.name, ratio: Math.round(ratio * 100) / 100, pass: ratio >= min };
  }),
}));

const worst = matrix.flatMap((row) => row.values.map((v) => ({ ...v, pair: row.label, kind: row.kind, min: row.min })))
  .sort((a, b) => a.ratio - b.ratio);
const failures = worst.filter((w) => !w.pass);

/* ── cross-check against the audit's own output ─────────────────────────
 * If this generator and scripts/audit-contrast.mjs ever disagree about a ratio,
 * the HUD would be showing numbers the repo's gate does not believe. Parse the
 * audit's printed lines and compare every one of them. */
function crossCheckAudit() {
  const out = execFileSync(process.execPath, ['scripts/audit-contrast.mjs'], { encoding: 'utf8' });
  const seen = new Map();
  let palette = null;
  for (const line of out.split('\n')) {
    const head = line.match(/^([a-z0-9-]+)$/);
    if (head) { palette = head[1]; continue; }
    const m = line.match(/[✓✗]\s+(\S+)\s+([\d.]+):1/);
    if (m && palette) seen.set(`${palette}|${m[1]}`, Number(m[2]));
  }
  const mismatches = [];
  let compared = 0;
  for (const row of matrix) {
    if (row.kind === 'graphic') continue;          // printed in a separate block
    for (const v of row.values) {
      const key = `${v.palette}|${row.fg}/${row.bg}`;
      if (!seen.has(key)) continue;
      compared++;
      if (Math.abs(seen.get(key) - v.ratio) > 0.01) {
        mismatches.push(`${key}: audit ${seen.get(key)} vs hud ${v.ratio}`);
      }
    }
  }
  return { compared, mismatches, auditFailures: out.includes('✗') };
}

/* ── the bio, verbatim ──────────────────────────────────────────────────
 * Extracted from docs/profile.md rather than retyped, so a variant that claims
 * to be showing the real biography cannot quietly be showing a paraphrase.
 * The word count travels with it and the renderer reports what it carried,
 * which turns "nothing was dropped" from a promise into a checkable claim.
 *
 * Plain string matching rather than a regex: the lines are markdown list items
 * with a bold tag, and building the pattern from a template literal inside this
 * file needed four levels of escaping for no benefit.
 */
function bio() {
  const src = readFileSync(PROFILE, 'utf8');
  const section = src.split('## Bio')[1]?.split('\n## ')[0] ?? '';
  // One line, not the rest of the section. Slicing to the end of the section
  // put the Spanish bio inside the English one, which then rendered as a
  // paragraph starting "- **ES:** Soy Ramón..." in the middle of the prose — and
  // the on-screen word count agreed with it, because the count was taken from
  // the same wrong string. A check that reads its input from the same place as
  // the thing it is checking cannot catch this class of error.
  const afterTag = (tag) => {
    const marker = '**' + tag + ':**';
    const at = section.indexOf(marker);
    if (at < 0) throw new Error('bio ' + tag + ' not found in ' + PROFILE);
    return section.slice(at + marker.length).split('\n')[0].replace(/^\s*[-*]?\s*/, '').trim();
  };
  const en = afterTag('EN');
  const es = afterTag('ES');
  // identity lines live in the Identity block, not the Bio block
  const identityBlock = src.split('## Identity')[1]?.split('\n## ')[0] ?? '';
  // '**' + label + ':**' is label.length + 5 characters. Stepping 4 instead of
  // 5 landed on the markdown list bullet, so the name came out as
  // '* Ramón Álvarez' — a small thing that would have been printed on a page.
  const field = (label) => {
    const marker = '**' + label + ':**';
    const at = identityBlock.indexOf(marker);
    if (at < 0) return '';
    const rest = identityBlock.slice(at + marker.length);
    return rest.replace(/^\s*[-*]?\s*/, '').split('\n')[0].trim();
  };
  return {
    en, es,
    words: { en: en.split(/\s+/).length, es: es.split(/\s+/).length },
    name: field('Name'),
    title: field('Title / tagline'),
    location: field('Location'),
  };
}

/* ── git history, unfaked ──────────────────────────────────────────────── */
function history() {
  const raw = execFileSync('git', ['log', '--format=%ad', '--date=short'], { encoding: 'utf8' });
  const perDay = new Map();
  for (const d of raw.trim().split('\n')) perDay.set(d, (perDay.get(d) ?? 0) + 1);
  const days = [...perDay.keys()].sort();
  const first = new Date(days[0]);
  const last = new Date(days[days.length - 1]);
  const span = Math.round((last - first) / 86400000) + 1;
  // every calendar day in the span, so the zeros are visible rather than
  // compressed away — an unevenly sampled series would misrepresent the repo
  const dense = [];
  for (let i = 0; i < span; i++) {
    const d = new Date(first.getTime() + i * 86400000).toISOString().slice(0, 10);
    dense.push({ date: d, count: perDay.get(d) ?? 0 });
  }
  const subjects = execFileSync('git', ['log', '--format=%s', '-12'], { encoding: 'utf8' })
    .trim().split('\n');
  return {
    total: Number(execFileSync('git', ['rev-list', '--count', 'HEAD'], { encoding: 'utf8' }).trim()),
    activeDays: perDay.size,
    first: days[0],
    last: days[days.length - 1],
    spanDays: span,
    daily: dense,
    peak: Math.max(...dense.map((d) => d.count)),
    recent: subjects,
  };
}

/* ── repository shape ────────────────────────────────────────────────────
 * Walked in Node rather than shelled out to find/awk. The shell version needed
 * four levels of escaping inside a JS template inside a sh -c, and got it wrong
 * in a way that failed loudly — which is better than failing quietly, but a
 * number this panel displays should not depend on quoting surviving.
 */
function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const SRC_EXT = /\.(astro|ts|css|mjs|js)$/;
const lineCount = (file) => {
  try { return readFileSync(file, 'utf8').split('\n').length; } catch { return 0; }
};

function repo() {
  const files = walk('src');
  const srcFiles = files.filter((f) => SRC_EXT.test(f));
  const routes = [
    ['/', 'src/pages/index.astro'],
    ['/about', 'src/pages/about.astro'],
    ['/projects', 'src/pages/projects/index.astro'],
    ['/projects/[slug]', 'src/pages/projects/[slug].astro'],
    ['/now', 'src/pages/now.astro'],
    ['/writing', 'src/pages/writing/index.astro'],
    ['/writing/[slug]', 'src/pages/writing/[slug].astro'],
  ].map(([route, file]) => ({ route, file, lines: lineCount(file) }));
  return {
    routes,
    components: files.filter((f) => f.startsWith('src/components/')).length,
    srcFiles: srcFiles.length,
    srcBytes: srcFiles.reduce((n, f) => n + statSync(f).size, 0),
    // loc across pages and components only: the whole of src/ would fold in
    // content collections and the stylesheet, which are a different kind of thing
    // from "how long are the routes"
    routeLoc: routes.reduce((n, r) => n + r.lines, 0),
    scripts: readdirSync('scripts').filter((f) => f.endsWith('.mjs')).length,
    palettes: palettes.length,
    tokensEach: CONTRACT.length,
  };
}

/* ── skills, straight out of the profile ───────────────────────────────── */
function skills() {
  const src = readFileSync(PROFILE, 'utf8');
  const section = src.split('## Skills')[1]?.split('\n## ')[0] ?? '';
  const groups = [];
  for (const line of section.split('\n')) {
    const m = line.match(/^- \*\*([^*]+):\*\*\s*(.+)$/);
    if (!m) continue;
    const items = m[2].split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean);
    groups.push({ group: m[1], items });
  }
  return { groups, total: groups.reduce((n, g) => n + g.items.length, 0) };
}

/* ── the diagram, restated as data so the HUD and the drawing cannot drift ─ */
function diagram() {
  const arch = readFileSync('prototypes/ascii-arch.html', 'utf8');
  const src = arch.split('/*__BEGIN_' + 'BUILD__*/')[1]?.split('/*__END_' + 'BUILD__*/')[0];
  if (!src) return null;
  const d = new Function(`${src}\nreturn buildDiagram;`)()();
  return {
    width: d.W,
    rows: d.lines.length,
    journeys: d.journeys.length,
    pathCells: d.journeys.flat().length + d.busPath.length,
    spans: d.lines.map((l) => l.html).join('').split('<span').length - 1,
  };
}

const stamp = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();

/* The dataset is dated by the COMMIT, not by the clock.
 *
 * Every page inlines this dataset, so a wall-clock timestamp made all six HTML
 * files differ on every single build — a 500 kB diff of nothing, which is the
 * fastest way to train someone to stop reading git output.
 *
 * The commit date is also the better answer. "Generated from the repository as
 * of commit b355ac0, dated 1 Oct 2026" says when the DATA was true, which is
 * what a reader of a HUD snapshot needs to know. "Generated at 14:22:07" says
 * when someone pressed a key, which they were present for. */
const stampDate = execFileSync('git', ['log', '-1', '--format=%ad', '--date=short'], { encoding: 'utf8' }).trim();
const data = {
  generated: {
    asOfCommit: stampDate,
    commit: stamp,
    note: 'Every value here is read from this repository at build time. None of it is invented. Regenerate with: task hud:build',
  },
  palettes,
  matrix,
  summary: {
    checks: matrix.length * palettes.length,
    worst: worst.slice(0, 5),
    failures: failures.length,
    alias: { token: 'control-border', resolvesTo: ALIAS_OF },
  },
  history: history(),
  repo: repo(),
  skills: skills(),
  bio: bio(),
  diagram: diagram(),
  projects: [
    { id: 'ralvaskills', cli: 'rsk', lang: 'Go', kind: 'tooling', note: 'AI skills collection, strict clean architecture' },
    { id: 'vtitan', cli: null, lang: 'Python', kind: 'robotics', note: 'WRO 2026 Future Engineers' },
    { id: 'klevor', cli: null, lang: 'Python', kind: 'robotics', note: 'WRO 2025 Future Engineers' },
  ],
};

const banner = `/* GENERATED by scripts/build-hud.mjs — do not hand-edit.
 *
 * ${data.generated.note}
 *
 * Snapshot of commit ${stamp}, as of ${data.generated.asOfCommit}.
 * A HUD is fake telemetry by genre convention. Nothing in this file is.
 */`;

writeFileSync(OUT, `${banner}\nexport const HUD = ${JSON.stringify(data, null, 2)};\n`);

/* The palette stylesheet, generated from the same tokens. Every HUD variant
 * links this rather than restating colours, so adding a palette or changing a
 * token reaches all of them, and none of them can end up describing a theme
 * that no longer exists. */
const paletteSheet = `/* GENERATED by scripts/build-hud.mjs from ${TOKENS} — do not hand-edit. */
${palettes.map((pl) => `${pl.name === 'tokyo-night' ? ':root,\n' : ''}[data-theme='${pl.name}'] {
${CONTRACT.concat('control-border').map((t) => `  --${t}: ${pl.tokens[t]};`).join('\n')}
}`).join('\n')}
`;
writeFileSync(OUT_CSS, paletteSheet);
console.log(`wrote ${OUT_CSS}`);

/* The same block is also spliced into hud.css.
 *
 * It was reached with @import, which works over http and mostly works over
 * file://, and "mostly" is the problem: every page in this directory is meant
 * to open by double-clicking it. A page that needs a server to show its colours
 * is a worse prototype than one that does not, and the fix is one line of the
 * build rather than a note telling the reader to start something. */
{
  const cssPath = 'prototypes/hud/hud.css';
  const OPEN = '/*@palettes-start*/';
  const CLOSE = '/*@palettes-end*/';
  let sheet = readFileSync(cssPath, 'utf8');
  const a = sheet.indexOf(OPEN);
  const b = sheet.indexOf(CLOSE);
  if (a < 0 || b < 0) {
    const ph = '/*__PALETTES__*/';
    if (!sheet.includes(ph)) throw new Error('hud.css: no palette markers and no placeholder');
    sheet = sheet.replace(ph, `${OPEN}\n${paletteSheet}${CLOSE}`);
  } else {
    sheet = sheet.slice(0, a + OPEN.length) + '\n' + paletteSheet + sheet.slice(b);
  }
  writeFileSync(cssPath, sheet);
  console.log('spliced palettes into hud.css');
}

/* ── bundling ─────────────────────────────────────────────────────────
 * Why the HTML files are generated rather than hand-editable.
 *
 * Every page here was a <script type="module">, which is the right way to write
 * it and completely broken to open. A module script is fetched with CORS, and a
 * document loaded over file:// has the opaque origin "null", so the browser
 * refuses every import:
 *
 *   Access to script at 'file:///.../primitives.js' from origin 'null' has
 *   been blocked by CORS policy
 *
 * Four of these files failed to load at all. The prototypes one directory up
 * have always opened straight from the filesystem, and the fix is to give them
 * the same property: one inlined classic <script> and no module graph.
 *
 * The sources are real ES modules under prototypes/hud/src/ and are bundled
 * with the esbuild that Astro already depends on, so nothing new is added to
 * the dependency tree and the modules stay modules in source.
 */
function esbuildPath() {
  // .bin/esbuild in this repo is a broken shim; the real artefact is the native
  // binary inside the pnpm store, and it has to be invoked directly rather than
  // through node, because it is an ELF executable and not a JavaScript entry.
  const bin = 'node_modules/.pnpm';
  for (const entry of readdirSync(bin)) {
    if (!entry.startsWith('esbuild@')) continue;
    for (const candidate of [
      join(bin, entry, 'node_modules/@esbuild', 'linux-x64', 'bin', 'esbuild'),
      join(bin, entry, 'node_modules/esbuild', 'bin', 'esbuild'),
    ]) {
      if (existsSync(candidate)) return candidate;
    }
  }
  if (existsSync('node_modules/.bin/esbuild')) return 'node_modules/.bin/esbuild';
  throw new Error('esbuild not found — it ships with Astro, so a broken install is the likely cause');
}

const VARIANTS = ['a-cockpit', 'b-panelwall', 'c-diegetic', 'd-scope', 'e-terminal', 'f-vector', 'g-modern', 'index'];

function bundle() {
  const esb = esbuildPath();
  let total = 0;
  for (const name of VARIANTS) {
    const entry = `prototypes/hud/src/${name}.js`;
    const js = execFileSync(esb, [
      entry,
      '--bundle',
      '--format=iife',
      '--target=es2022',
      '--charset=utf8',
      '--legal-comments=none',
    ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });

    if (/\bimport\s*[{*]/.test(js) || /from\s*["']\.\.?\//.test(js)) {
      throw new Error(name + ': bundle still contains an import, so it would fail over file://');
    }
    if (/\brequire\s*\(/.test(js)) {
      throw new Error(name + ': bundle contains require(), which a browser cannot satisfy');
    }

    /* Replaced between permanent markers rather than at a marker that is
     * consumed on the first run. A consumed marker means the build works once
     * and then fails on every subsequent run with a message about a missing
     * marker, which is a confusing way to learn that a build is not
     * idempotent. */
    const file = `prototypes/hud/${name}.html`;
    const OPEN = '/*@bundle-start*/';
    const CLOSE = '/*@bundle-end*/';
    let html = readFileSync(file, 'utf8');

    const banner = `/* Bundled from src/${name}.js by scripts/build-hud.mjs.
   A module script cannot be loaded over file:// — the document has the opaque
   origin "null" and every import is refused — so each page ships as one inlined
   classic script with no module graph. Edit src/${name}.js, not this block. */`;

    if (!banner.startsWith('/*') || !banner.endsWith('*/')) {
      throw new Error(`${name}: the bundle banner is not a complete comment`);
    }

    const a = html.indexOf(OPEN);
    const b = html.indexOf(CLOSE);
    if (a < 0 || b < 0) {
      // first run: the page still carries the placeholder
      const ph = '<script>/* @bundle */</script>';
      if (!html.includes(ph)) throw new Error(`${file}: no bundle markers and no placeholder`);
      html = html.replace(ph, `<script>\n${OPEN}\n${banner}\n${js}\n${CLOSE}\n</script>`);
    } else {
      html = html.slice(0, a + OPEN.length) + '\n' + banner + '\n' + js + '\n' + html.slice(b);
    }
    writeFileSync(file, html);
    total++;
    console.log(`  bundled ${name}.js -> ${name}.html  ${(js.length / 1024).toFixed(1)} kB`);
  }
  return total;
}

console.log(`bundled ${bundle()} pages`);

/* ── report, and refuse to lie ─────────────────────────────────────────── */
const cc = crossCheckAudit();
console.log(`wrote ${OUT}`);
console.log(`  palettes        ${palettes.length} x ${CONTRACT.length} tokens`);
console.log(`  contrast matrix ${matrix.length} pairs x ${palettes.length} palettes = ${data.summary.checks} ratios`);
console.log(`  worst ratio     ${worst[0].ratio}:1  (${worst[0].pair}, ${worst[0].kind})`);
console.log(`  failures        ${failures.length}`);
console.log(`  history         ${data.history.total} commits over ${data.history.activeDays} active days, span ${data.history.spanDays}d, peak ${data.history.peak}/day`);
console.log(`  repo            ${data.repo.srcFiles} src files, ${data.repo.srcBytes} bytes, ${data.repo.routes.length} routes`);
console.log(`  skills          ${data.skills.total} items in ${data.skills.groups.length} groups`);
console.log(`  bio             ${data.bio.words.en} words EN / ${data.bio.words.es} words ES, verbatim`);
console.log(`  audit crosscheck ${cc.compared} ratios compared, ${cc.mismatches.length} mismatched`);

let bad = false;
if (cc.mismatches.length) {
  console.error('\n✗ HUD ratios disagree with scripts/audit-contrast.mjs:');
  for (const m of cc.mismatches) console.error(`    ${m}`);
  bad = true;
}
if (failures.length) {
  console.error(`\n✗ ${failures.length} contrast pair(s) below threshold — the HUD would be showing failures as if they were fine.`);
  bad = true;
}
if (cc.auditFailures && !failures.length) {
  console.error('\n✗ the audit reports a failure this generator did not reproduce.');
  bad = true;
}
process.exit(bad ? 1 : 0);
