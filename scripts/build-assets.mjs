#!/usr/bin/env node
/**
 * Renders the raster assets from their sources, with a headless Chromium.
 *
 *   CHROME=/path/to/chrome task assets:build
 *
 *   public/favicon.ico          16, 32 and 48 px, from public/favicon.svg
 *   public/apple-touch-icon.png 180 px
 *   public/og.png               1200x630 social card, from scripts/assets/og.html
 *
 * Chromium is not a dependency of the repo; point CHROME at any Chromium,
 * Chrome or chrome-headless-shell, or have one called chromium,
 * chromium-browser or google-chrome on PATH. The outputs are committed, so
 * this only needs to run when a source changes.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');

function findChrome() {
  const candidates = [process.env.CHROME, 'chromium', 'chromium-browser', 'google-chrome', 'chrome-headless-shell'].filter(Boolean);
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' });
      return bin;
    } catch {
      /* try the next one */
    }
  }
  throw new Error('No Chromium found. Set CHROME to the path of a Chromium, Chrome or chrome-headless-shell.');
}

const chrome = findChrome();
const work = mkdtempSync(join(tmpdir(), 'rd-assets-'));

/** A screenshot of `url` at `width` x `height`, as PNG bytes. */
function shot(url, width, height, { transparent = false } = {}) {
  const out = join(work, `${width}x${height}-${Math.random().toString(36).slice(2)}.png`);
  const args = [
    '--headless',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${width},${height}`,
    '--timeout=4000',
    ...(transparent ? ['--default-background-color=00000000'] : []),
    `--screenshot=${out}`,
    url,
  ];
  execFileSync(chrome, args, { stdio: 'ignore' });
  return readFileSync(out);
}

/** The favicon at `size` px, on a page that does nothing else. */
function icon(size, { transparent }) {
  const svg = pathToFileURL(join(PUBLIC, 'favicon.svg')).href;
  const page = join(work, `icon-${size}.html`);
  writeFileSync(page, `<!doctype html><style>*{margin:0}html,body{width:${size}px;height:${size}px;background:${transparent ? 'transparent' : '#07080f'};overflow:hidden}img{display:block;width:${size}px;height:${size}px}</style><img src="${svg}">`);
  return shot(pathToFileURL(page).href, size, size, { transparent });
}

/** An .ico holding PNG images, which every current browser reads. */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size === 256 ? 0 : size, 0);
    e.writeUInt8(size === 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

try {
  const sizes = [16, 32, 48];
  writeFileSync(join(PUBLIC, 'favicon.ico'), ico(sizes.map((size) => ({ size, data: icon(size, { transparent: true }) }))));
  writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), icon(180, { transparent: false }));
  writeFileSync(join(PUBLIC, 'og.png'), shot(pathToFileURL(join(ROOT, 'scripts/assets/og.html')).href, 1200, 630));
  console.log('  public/favicon.ico, apple-touch-icon.png, og.png');
} finally {
  rmSync(work, { recursive: true, force: true });
}
