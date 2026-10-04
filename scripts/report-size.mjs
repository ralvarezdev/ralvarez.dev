#!/usr/bin/env node
/**
 * Per-route weight of the built site.
 *
 *   task size
 *
 * The site-wide total in dist/_astro is misleading: each route loads only the
 * scripts and styles its page references, so the number that matters is what a
 * visitor downloads for one route. This reads every built page, collects the
 * /_astro assets it links, and reports their gzip size. Fonts are counted from
 * the <link rel="preload" as="font"> tags: that is the default pairing, which
 * every page fetches; the other pairings load only when someone picks one.
 *
 * Report only, no budget: it exits 0 whatever the numbers are.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const gzip = (buf) => gzipSync(buf, { level: 9 }).length;
const kb = (n) => (n / 1024).toFixed(1).padStart(6);

function pagesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return pagesIn(path);
    return e.name.endsWith('.html') ? [path] : [];
  });
}

const rows = pagesIn(DIST).map((file) => {
  const html = readFileSync(file, 'utf8');
  const assets = new Set(
    [...html.matchAll(/(?:src|href)="(\/_astro\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]),
  );
  const total = { js: [0, 0], css: [0, 0], font: [0, 0] };
  for (const asset of assets) {
    const buf = readFileSync(join(DIST, asset));
    const kind = asset.endsWith('.js') ? 'js' : 'css';
    total[kind][0] += buf.length;
    total[kind][1] += gzip(buf);
  }
  const fonts = [...html.matchAll(/<link[^>]*as="font"[^>]*href="(\/_astro\/[^"]+)"/g)].map((m) => m[1]);
  for (const asset of fonts) {
    // woff2 is already compressed; gzip would only add noise
    const size = readFileSync(join(DIST, asset)).length;
    total.font[0] += size;
    total.font[1] += size;
  }
  const route = '/' + file.slice(DIST.length + 1).replace(/index\.html$/, '');
  return { route, html: gzip(Buffer.from(html)), ...total };
});

console.log(`${'route'.padEnd(26)} ${'html'.padStart(6)} ${'js'.padStart(6)} ${'css'.padStart(6)} ${'fonts'.padStart(6)} ${'total'.padStart(6)}   (KB, gzip)`);
for (const r of rows.sort((a, b) => b.js[1] + b.css[1] - (a.js[1] + a.css[1]))) {
  const total = r.html + r.js[1] + r.css[1] + r.font[1];
  console.log(`${r.route.padEnd(26)} ${kb(r.html)} ${kb(r.js[1])} ${kb(r.css[1])} ${kb(r.font[1])} ${kb(total)}`);
}
