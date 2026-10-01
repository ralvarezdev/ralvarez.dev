#!/usr/bin/env node
/**
 * WCAG AA contrast audit for every palette in src/styles/tokens.css.
 *
 *   task tokens:audit
 *
 * The README claims all seven palettes clear 4.5:1 for text on both --bg and
 * --bg-elev. This is what keeps that claim honest — two mockup values already
 * failed it (Nord and Monochrome --accent-3) and were substituted.
 *
 * Node, not Python: the repo already pins Node via mise, so an audit script
 * in another language would mean pinning a second runtime for one check.
 *
 * Exit code is non-zero on any failure, so it can gate CI.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = join(ROOT, 'src/styles/tokens.css');
const MIN = 4.5; // WCAG 2.2 AA for normal-size text

/** Relative luminance per WCAG 2.x. */
function luminance(hex) {
  const h = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(TOKENS, 'utf8');

// Each [data-theme='x'] block. The bare :root block is the default palette and
// carries no theme name, so it is matched by the selector prefix instead.
const blocks = [...css.matchAll(/(\[data-theme='[\w-]+'\]|:root),?\s*\{([^}]*)\}/g)].map(
  ([, selector, body]) => ({
    name: selector.match(/data-theme='([\w-]+)'/)?.[1] ?? 'tokyo-night (default :root)',
    tokens: Object.fromEntries(
      [...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(([, k, v]) => [k, v]),
    ),
  }),
);

/** Pairs that render as text at normal size. fg-faint is deliberately absent:
 *  it is metadata and decoration only — it fails AA on most of these palettes
 *  by design, which is why the mockups use it for timestamps and dividers. */
const CHECKS = [
  ['fg', 'bg'],
  ['fg', 'bg-elev'],
  ['fg-muted', 'bg'],
  ['fg-muted', 'bg-elev'],
  ['accent', 'bg'],
  ['accent-2', 'bg'],
  ['accent-3', 'bg'],
  ['accent-3', 'bg-elev'],
];

/**
 * Inverted pairs: surfaces that paint an accent background with --bg text.
 * The primary CTA and the /projects statusbar both do this, so the foreground
 * is the page background rather than --fg. Checked separately because a token
 * can pass as foreground and fail as background.
 */
const INVERTED = [
  ['bg', 'accent'],
  ['bg', 'accent-2'],
  ['bg', 'success'],
];

let failures = 0;

for (const { name, tokens } of blocks) {
  const all = [...CHECKS, ...INVERTED];
  const missing = all.flatMap(([f, b]) => (tokens[f] && tokens[b] ? [] : [`${f}/${b}`]));
  if (missing.length) {
    console.error(`\n✗ ${name} — missing tokens: ${missing.join(', ')}`);
    failures += 1;
    continue;
  }

  console.log(`\n${name}`);
  for (const [fgKey, bgKey] of all) {
    const ratio = contrast(tokens[fgKey], tokens[bgKey]);
    const ok = ratio >= MIN;
    if (!ok) failures += 1;
    console.log(
      `  ${ok ? '✓' : '✗'} ${(fgKey + '/' + bgKey).padEnd(20)} ${ratio
        .toFixed(2)
        .padStart(6)}:1   ${tokens[fgKey]} on ${tokens[bgKey]}`,
    );
  }
}

console.log(
  failures === 0
    ? `\nAll ${blocks.length} palettes pass AA (${MIN}:1) on every checked pair.\n`
    : `\n${failures} failure(s). Fix the tokens or relax the claim in README.md.\n`,
);

process.exit(failures === 0 ? 0 : 1);