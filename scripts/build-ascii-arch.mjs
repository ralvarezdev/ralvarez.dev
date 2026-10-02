#!/usr/bin/env node
/**
 * Splices the diagram and flow source into prototypes/ascii-arch.html, and
 * regenerates the palette block from src/styles/tokens.css.
 *
 *   node scripts/build-ascii-arch.mjs path/to/build.js path/to/flow.js
 *
 * Every step exists because of a specific failure, not for tidiness:
 *
 *  - The palette is COPIED from tokens.css rather than hand-written. A hand-kept
 *    second copy of a palette is a second thing that can be wrong, and it was:
 *    Nord and Monochrome shipped 12-digit hex values for a week while the
 *    contrast audit reported them passing, because the audit's regex read the
 *    first six characters of a value the browser had already discarded. This
 *    script refuses to emit a hex value CSS would throw away.
 *
 *  - The script blocks are spliced between permanent delimiters rather than
 *    edited in place, because editing this file corrupted it repeatedly, each
 *    time by duplicating a repeated token. Verifiable output beats convenient
 *    output.
 *
 *  - The palette block is validated as it is generated: ten themes, at least
 *    thirteen tokens each, every hex of legal CSS length.
 *
 * Finally it runs the verifier, so a diagram that no longer matches its paths
 * fails the build rather than shipping.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const HTML = 'prototypes/ascii-arch.html';
const TOKENS = 'src/styles/tokens.css';

// Assembled by concatenation. These exact literals are the one thing a
// text-editing tool kept duplicating in this repo.
const MARK = {
  build: ['/*__BEGIN_' + 'BUILD__*/', '/*__END_' + 'BUILD__*/'],
  flow: ['/*__BEGIN_' + 'FLOW__*/', '/*__END_' + 'FLOW__*/'],
  palette: ['/*__BEGIN_' + 'PALETTE__*/', '/*__END_' + 'PALETTE__*/'],
};

const between = (source, [open, close], what) => {
  const i = source.indexOf(open);
  const j = source.indexOf(close);
  if (i < 0 || j < 0) throw new Error(`${what}: delimiters not found in ${HTML}`);
  if (j < i) throw new Error(`${what}: delimiters are inverted`);
  return { i, j, open, close };
};

const splice = (source, [open, close], body, what) => {
  const { i, j } = between(source, [open, close], what);
  return source.slice(0, i + open.length) + '\n' + body.trimEnd() + '\n' + source.slice(j);
};

/* ── 1. palette, from the single source of truth ─────────────────────────── */
function paletteBlock() {
  const tokens = readFileSync(TOKENS, 'utf8');
  const found = [...tokens.matchAll(/\[data-theme='([a-z0-9-]+)'\]\s*\{([^}]*)\}/g)];
  if (found.length !== 10) {
    throw new Error(`expected 10 palettes in ${TOKENS}, found ${found.length}`);
  }
  const seen = new Set();
  const out = found.map(([, name, body]) => {
    if (seen.has(name)) throw new Error(`duplicate palette "${name}"`);
    seen.add(name);
    const vars = [...body.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)];
    if (vars.length < 13) {
      throw new Error(`palette "${name}" declares only ${vars.length} tokens, the contract requires 13`);
    }
    for (const [, prop, hex] of vars) {
      // CSS accepts 3, 4, 6 or 8 digits and silently discards anything else, so
      // a 12-digit value renders as no colour at all while any regex that reads
      // the first six characters still calls it valid. That is precisely how
      // two palettes shipped with no --accent-3 for a week.
      if (![3, 4, 6, 8].includes(hex.length - 1)) {
        throw new Error(`"${name}" ${prop}: #${hex.slice(1)} is ${hex.length - 1} digits — CSS discards it`);
      }
    }
    const decls = vars.map(([, p, v]) => `  ${p}: ${v};`).join('\n');
    return `${name === 'tokyo-night' ? ':root,\n' : ''}[data-theme='${name}'] {\n${decls}\n}`;
  }).join('\n');
  return `/* Generated from ${TOKENS} by scripts/build-ascii-arch.mjs.\n` +
         `   Do not hand-edit: edit tokens.css and re-run. */\n${out}`;
}

let html = readFileSync(HTML, 'utf8');

const [buildPath, flowPath] = process.argv.slice(2);
if (buildPath) {
  html = splice(html, MARK.build, readFileSync(buildPath, 'utf8'), 'build');
  console.log(`spliced ${buildPath}`);
}
if (flowPath) {
  html = splice(html, MARK.flow, readFileSync(flowPath, 'utf8'), 'flow');
  console.log(`spliced ${flowPath}`);
}

html = splice(html, MARK.palette, paletteBlock(), 'palette');
const names = [...html.slice(...Object.values(between(html, MARK.palette, 'palette')).slice(0, 2))
  .matchAll(/\[data-theme='([a-z0-9-]+)'\]/g)].map((m) => m[1]);
writeFileSync(HTML, html);
console.log(`palettes injected: ${names.length} (${names.join(', ')})`);

execFileSync(process.execPath, ['scripts/verify-ascii-arch.mjs'], { stdio: 'inherit' });
