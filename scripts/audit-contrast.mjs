#!/usr/bin/env node
/**
 * WCAG AA contrast audit for every palette in src/styles/tokens.css.
 *
 *   task tokens:audit
 *
 * The README claims all ten palettes clear 4.5:1 for text on both --bg and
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

/** `color-mix(in srgb, over pct%, under)` for two 6-digit hex values. */
function mix(over, under, pct) {
  const o = over.replace('#', '');
  const u = under.replace('#', '');
  const out = [0, 2, 4].map((i) => {
    const a = parseInt(o.slice(i, i + 2), 16);
    const b = parseInt(u.slice(i, i + 2), 16);
    return Math.round(a * pct + b * (1 - pct)).toString(16).padStart(2, '0');
  });
  return `#${out.join('')}`;
}

function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(TOKENS, 'utf8');

/**
 * Palette blocks only: `[data-theme='x'] { … }`, including the default palette
 * written as `:root, [data-theme='tokyo-night'] { … }`.
 *
 * The shared bare `:root { … }` fallback is deliberately NOT matched here — it
 * holds no hex of its own, and treating it as a palette produced a phantom
 * "tokyo-night (default :root)" with every token missing. It is parsed
 * separately as SHARED below.
 */
const blocks = [...css.matchAll(/(?::root\s*,\s*)?(\[data-theme=['"][\w-]+['"]\])\s*\{([^}]*)\}/g)].map(
  ([, selector, body]) => {
    const declared = Object.fromEntries(
      [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()]),
    );
    const tokens = {};
    const aliases = {};
    const malformed = [];
    for (const [k, v] of Object.entries(declared)) {
      if (v.startsWith('#')) {
        // A hex must be 3, 4, 6 or 8 digits. Anything else is invalid CSS: the
        // browser drops the declaration and the token silently renders as
        // nothing. Two palettes shipped 12-digit values that an older regex
        // truncated to their first 6 chars and reported as passing, so this
        // is a hard failure rather than a skipped token.
        if (!/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) {
          malformed.push(`${k}: ${v} (${v.length - 1} digits)`);
          continue;
        }
        tokens[k] = v;
      } else {
        aliases[k] = v;
      }
    }
    return {
      name: selector.match(/data-theme=['"]([\w-]+)['"]/)?.[1] ?? 'unnamed',
      tokens,
      malformed,
      /** Deferred alias, e.g. control-border → fg-muted. Resolved after every
       *  palette is parsed, since the referenced token may live in a block
       *  that appears later in the file. */
      aliases,
    };
  },
);

if (blocks.length === 0) {
  console.error('\n✗ No palette blocks parsed from tokens.css — check selector regex.\n');
  process.exit(1);
}

/**
 * A token may be declared as `var(--other)` in the shared :root fallback rather
 * than repeated in all ten palettes. Resolve those aliases against each
 * palette's own values now that all blocks are known, so an alias is audited as
 * what it renders as rather than skipped.
 */
// The shared fallback block: a bare `:root { … }`. Distinguished from the
// default palette (`:root,\n[data-theme='tokyo-night'] { … }`) by requiring no
// comma before the brace. Only its var() aliases are used.
const SHARED = [...css.matchAll(/:root\s*\{([^}]*)\}/g)]
  .map(([, body]) => body)
  .find((body) => /var\(/.test(body)) ?? '';
const sharedAliases = Object.fromEntries(
  [...SHARED.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\)\s*;/g)].map(([, k, v]) => [k, v]),
);

for (const block of blocks) {
  for (const [key, target] of Object.entries({ ...sharedAliases, ...block.aliases })) {
    if (block.tokens[key] === undefined) block.tokens[key] = block.tokens[target];
  }
}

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
  // Added with the status bar and the state chips: --accent is text on
  // --bg-elev in the bar's resting state, and the three state colours are text
  // on both surfaces (console output, chips, now/about readouts).
  ['accent', 'bg-elev'],
  ['accent-2', 'bg-elev'],
  ['success', 'bg'],
  ['success', 'bg-elev'],
  ['warn', 'bg'],
  ['warn', 'bg-elev'],
  ['danger', 'bg'],
  ['danger', 'bg-elev'],
];

/**
 * Status chips (.fx-chip--ok / --warn) tint their own background with 8% of
 * the state colour, which lowers the contrast of the text a little. Each entry
 * is [text token, surface token, tint %]; the background is the tint mixed over
 * the surface, as color-mix(in srgb) does.
 */
const TINTED = [
  ['success', 'bg', 0.08],
  ['success', 'bg-elev', 0.08],
  ['warn', 'bg', 0.08],
  ['warn', 'bg-elev', 0.08],
];

/**
 * Non-text contrast, WCAG 1.4.11. A token can clear 4.5:1 as text and still
 * fail 3:1 as a graphic — and the home page's 2px top rule is a graphic that
 * must be perceivable against --bg to count as a boundary or ornament at all.
 * Separate threshold, separate list, because the requirement is different.
 */
const GRAPHIC_MIN = 3;
const GRAPHIC = [
  ['accent', 'bg'],
  ['control-border', 'bg'],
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
  ['bg', 'warn'],
];

let failures = 0;

for (const { name, tokens, malformed } of blocks) {
  if (malformed.length) {
    console.error(`\n✗ ${name} — invalid hex values: ${malformed.join(', ')}`);
    console.error('  The browser discards these declarations, so the tokens do not exist.');
    failures += 1;
    continue;
  }

  const all = [...CHECKS, ...INVERTED, ...TINTED.map(([f, b]) => [f, b])];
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

  console.log('  -- tinted chips --');
  for (const [fgKey, surfaceKey, pct] of TINTED) {
    const bg = mix(tokens[fgKey], tokens[surfaceKey], pct);
    const ratio = contrast(tokens[fgKey], bg);
    const ok = ratio >= MIN;
    if (!ok) failures += 1;
    console.log(
      `  ${ok ? '✓' : '✗'} ${(fgKey + '/' + surfaceKey + '+' + pct * 100 + '%').padEnd(20)} ${ratio
        .toFixed(2)
        .padStart(6)}:1   ${tokens[fgKey]} on ${bg}`,
    );
  }

  console.log(`  -- non-text (WCAG 1.4.11, ${GRAPHIC_MIN}:1) --`);
  for (const [fgKey, bgKey] of GRAPHIC) {
    const fg = tokens[fgKey];
    if (!fg) {
      // The alias did not resolve to a hex literal. Report it rather than
      // crashing on undefined — an unresolvable token is a token problem.
      console.error(`  ✗ ${fgKey} — unresolvable, expected a hex or a var() alias`);
      failures += 1;
      continue;
    }
    const ratio = contrast(fg, tokens[bgKey]);
    const ok = ratio >= GRAPHIC_MIN;
    if (!ok) failures += 1;
    console.log(
      `  ${ok ? '✓' : '✗'} ${(fgKey + '/' + bgKey).padEnd(20)} ${ratio
        .toFixed(2)
        .padStart(6)}:1   ${fg} on ${tokens[bgKey]}`,
    );
  }
}

console.log(
  failures === 0
    ? `\nAll ${blocks.length} palettes pass AA (${MIN}:1) for text and ${GRAPHIC_MIN}:1 for non-text.\n`
    : `\n${failures} failure(s). Fix the tokens or relax the claim in README.md.\n`,
);

process.exit(failures === 0 ? 0 : 1);