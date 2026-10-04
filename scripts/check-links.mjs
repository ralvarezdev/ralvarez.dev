#!/usr/bin/env node
/**
 * Checks the links of the built site: every internal href and src in dist/
 * must land on a file that exists, and every #fragment on an id in its page.
 * The routes the console offers (dist/console.json) are checked the same way.
 *
 *   task links:check        (needs `task build` first)
 *
 * External URLs are not fetched here: that needs the network and is flaky in a
 * gate. Exit code is non-zero on any broken link, so it can gate CI.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (!existsSync(DIST)) {
  console.error('dist/ not found: run `task build` first.');
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const idsOf = new Map(
  pages.map((f) => [f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]),
);

/** The file a URL path is served from, or undefined. */
function fileFor(path) {
  const clean = decodeURIComponent(path);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

const broken = [];
let checked = 0;

function check(from, url) {
  if (!url || url.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(url)) return; // external, mailto, data
  const [pathAndQuery, fragment] = url.split('#');
  const path = pathAndQuery.split('?')[0];
  checked += 1;

  const target = path === '' ? from : path.startsWith('/') ? fileFor(path) : fileFor(join(dirname(from).slice(DIST.length) || '/', path));
  if (!target) return broken.push(`${from.slice(DIST.length)}: ${url} (no such file)`);
  if (fragment && target.endsWith('.html') && !idsOf.get(target)?.has(fragment)) {
    broken.push(`${from.slice(DIST.length)}: ${url} (no element with id "${fragment}")`);
  }
}

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/<(?:a|link|img|script|source)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) check(page, m[1]);
}

const consoleJson = join(DIST, 'console.json');
if (existsSync(consoleJson)) {
  const data = JSON.parse(readFileSync(consoleJson, 'utf8'));
  for (const r of data.routes ?? []) check(consoleJson, r.href);
  for (const p of data.projects ?? []) check(consoleJson, `/projects/${p.id}/`);
}

if (broken.length) {
  console.error(`\n${broken.length} broken link(s) of ${checked} checked:\n`);
  for (const b of broken) console.error(`  ${b}`);
  console.error('');
  process.exit(1);
}
console.log(`${checked} internal links and anchors in ${pages.length} pages: all resolve.`);
