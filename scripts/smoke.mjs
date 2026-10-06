#!/usr/bin/env node
/**
 * Smoke test of a running copy of the site: the routes in its sitemap, the 404,
 * the response headers, the cache policy, the fonts and og.png.
 *
 *   task smoke -- http://localhost:4321            (pnpm preview)
 *   task smoke -- https://<project>.pages.dev
 *   task smoke -- https://ralvarez.dev
 *
 * Redirects are not followed: a route that answers 3xx fails, and that is how
 * the old ralvarez.dev -> klevor.ralvarez.dev rule shows up. The sitemap lists
 * canonical https://ralvarez.dev URLs, so only their path is used.
 *
 * `astro preview` does not apply public/_headers, so the header and cache checks
 * are skipped for localhost (pass --headers to force them). Exit code is
 * non-zero on any failure.
 */

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
if (!target) {
  console.error('usage: task smoke -- <base url>');
  process.exit(2);
}

const BASE = new URL(target);
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(BASE.hostname);
const checkHeaders = args.includes('--headers') || !isLocal;

const failures = [];
let passed = 0;

function expect(ok, label, detail = '') {
  if (ok) {
    passed += 1;
    return;
  }
  failures.push(detail ? `${label} (${detail})` : label);
}

async function get(path) {
  return fetch(new URL(path, BASE), { redirect: 'manual' });
}

// Routes: every <loc> in the sitemap, plus the fixed files
const sitemap = await get('/sitemap.xml');
expect(sitemap.status === 200, '/sitemap.xml answers 200', `got ${sitemap.status}`);
const sitemapText = sitemap.status === 200 ? await sitemap.text() : '';
const routes = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
expect(routes.length > 0, 'the sitemap lists routes');

for (const path of routes) {
  const res = await get(path);
  const type = res.headers.get('content-type') ?? '';
  const where = res.headers.get('location');
  expect(
    res.status === 200 && type.includes('text/html'),
    `${path} answers 200 text/html`,
    `got ${res.status}${where ? ` -> ${where}` : ''} ${type}`,
  );
}

for (const path of ['/robots.txt', '/console.json', '/favicon.svg', '/favicon.ico', '/apple-touch-icon.png']) {
  const res = await get(path);
  expect(res.status === 200, `${path} answers 200`, `got ${res.status}`);
}

// 404
const missing = await get('/this-route-does-not-exist');
expect(missing.status === 404, 'an unknown route answers 404', `got ${missing.status}`);
expect((await missing.text()).includes('<html'), 'the 404 has a page body');

// og.png
const og = await get('/og.png');
expect(og.status === 200 && og.headers.get('content-type') === 'image/png', '/og.png is a PNG', `got ${og.status} ${og.headers.get('content-type')}`);
const home = await (await get('/')).text();
expect(/property="og:image" content="https:\/\/ralvarez\.dev\/og\.png"/.test(home), 'the home page points og:image at /og.png');

// Fonts: found through the home page's stylesheets, as a browser would
const sheets = [...home.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1]);
const fontUrls = new Set();
for (const sheet of sheets) {
  const css = await (await get(sheet)).text();
  for (const m of css.matchAll(/url\((\/_astro\/[^)]+\.woff2)\)/g)) fontUrls.add(m[1]);
}
expect(fontUrls.size > 0, 'the home page loads self-hosted fonts');
for (const font of fontUrls) {
  const res = await get(font);
  expect(res.status === 200 && res.headers.get('content-type')?.includes('font/woff2'), `${font} is served as font/woff2`, `got ${res.status} ${res.headers.get('content-type')}`);
  if (checkHeaders) {
    expect(/immutable/.test(res.headers.get('cache-control') ?? ''), `${font} is cached as immutable`, res.headers.get('cache-control') ?? 'no cache-control');
  }
}

// Headers
if (checkHeaders) {
  const res = await get('/');
  const wanted = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'SAMEORIGIN',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };
  for (const [name, value] of Object.entries(wanted)) {
    expect(res.headers.get(name) === value, `/ sends ${name}: ${value}`, res.headers.get(name) ?? 'missing');
  }
  expect(/max-age=86400/.test(og.headers.get('cache-control') ?? ''), '/og.png is cached for a day', og.headers.get('cache-control') ?? 'no cache-control');
} else {
  console.log('headers: skipped on localhost (astro preview ignores _headers; pass --headers to force)');
}

console.log(`${BASE.origin}: ${passed} passed, ${failures.length} failed`);
for (const failure of failures) console.error(`  FAIL ${failure}`);
process.exit(failures.length ? 1 : 0);
