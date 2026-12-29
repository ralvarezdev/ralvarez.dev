#!/usr/bin/env node
/**
 * Renders raster brand and OpenGraph assets with a headless Chromium.
 *
 *   CHROME=/path/to/chrome task assets:build
 *
 *   public/favicon.ico          16, 32 and 48 px, from public/favicon.svg
 *   public/apple-touch-icon.png 180 px
 *   public/og.png               1200x630 default social card
 *   public/og/<slug>.png        1200x630 social card per project in src/content/projects
 *
 * Chromium is not a dependency of the repo; point CHROME at any Chromium,
 * Chrome or chrome-headless-shell, or have one on PATH.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse as parseYaml } from "yaml";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const PROJECTS_DIR = join(ROOT, "src/content/projects");
const OG_DIR = join(PUBLIC, "og");

const LANG_COLORS = {
  Go: "#7dcfff",
  Python: "#e0af68",
  TypeScript: "#7aa2f7",
  Kotlin: "#bb9af7",
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function findChrome() {
  const candidates = [
    process.env.CHROME,
    "chromium",
    "chromium-browser",
    "google-chrome",
    "chrome-headless-shell",
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      execFileSync(bin, ["--version"], { stdio: "ignore" });
      return bin;
    } catch {
      /* try the next one */
    }
  }
  throw new Error("No Chromium found. Set CHROME to the path of a Chromium, Chrome or chrome-headless-shell.");
}

const chrome = findChrome();
const work = mkdtempSync(join(tmpdir(), "rd-assets-"));

/** A screenshot of `url` at `width` x `height`, as PNG bytes. */
function shot(url, width, height, { transparent = false } = {}) {
  const out = join(work, `${width}x${height}-${Math.random().toString(36).slice(2)}.png`);
  const args = [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${width},${height}`,
    "--timeout=5000",
    ...(transparent ? ["--default-background-color=00000000"] : []),
    `--screenshot=${out}`,
    url,
  ];
  execFileSync(chrome, args, { stdio: "ignore" });
  return readFileSync(out);
}

/** The favicon at `size` px, on a page that does nothing else. */
function icon(size, { transparent }) {
  const svg = pathToFileURL(join(PUBLIC, "favicon.svg")).href;
  const page = join(work, `icon-${size}.html`);
  writeFileSync(
    page,
    `<!doctype html><style>*{margin:0}html,body{width:${size}px;height:${size}px;background:${transparent ? "transparent" : "#020204"};overflow:hidden}img{display:block;width:${size}px;height:${size}px}</style><img src="${svg}">`,
  );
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

function projectCardHtml(slug, data) {
  const sans400Url = pathToFileURL(
    join(ROOT, "node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2"),
  ).href;
  const sans700Url = pathToFileURL(
    join(ROOT, "node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff2"),
  ).href;
  const mono400Url = pathToFileURL(
    join(ROOT, "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2"),
  ).href;
  const mono600Url = pathToFileURL(
    join(ROOT, "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2"),
  ).href;
  const primaryLang = String(data.lang ?? "").split(",")[0].trim();
  const dot = LANG_COLORS[primaryLang] ?? "#7dcfff";
  const summary = String(data.summary ?? "").replace(/\s+/g, " ").trim();
  const tags = Array.isArray(data.tags) ? data.tags.slice(0, 6) : [];
  const sourceBadge = data.source === "private" ? "source: private" : "public";
  return `<!doctype html>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 400; src: url('${sans400Url}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 700; src: url('${sans700Url}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 400; src: url('${mono400Url}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url('${mono600Url}') format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative;
    background:
      radial-gradient(ellipse 64% 72% at 86% 24%, rgba(125, 207, 255, 0.10), transparent 70%),
      #020204;
    color: #e8e8f0;
    font-family: 'IBM Plex Sans', sans-serif;
  }
  .grid {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(136, 136, 168, 0.16) 1px, transparent 1px);
    background-size: 28px 28px;
  }
  .topline {
    position: absolute;
    inset: 0 0 auto;
    height: 4px;
    background: linear-gradient(90deg, #ffffff 0%, #7dcfff 38%, transparent 76%);
  }
  .corner { position: absolute; width: 48px; height: 48px; border: 0 solid #8888a8; }
  .tl { top: 36px; left: 36px; border-top-width: 2.5px; border-left-width: 2.5px; }
  .tr { top: 36px; right: 36px; border-top-width: 2.5px; border-right-width: 2.5px; }
  .bl { bottom: 36px; left: 36px; border-bottom-width: 2.5px; border-left-width: 2.5px; }
  .br { bottom: 36px; right: 36px; border-bottom-width: 2.5px; border-right-width: 2.5px; }
  .mark-deco { position: absolute; right: 86px; top: 175px; width: 200px; height: 200px; opacity: 0.11; }
  main {
    position: absolute;
    left: 100px;
    right: 100px;
    top: 84px;
    bottom: 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 14px;
    font: 600 20px/1 'IBM Plex Mono', monospace;
    letter-spacing: 0.12em;
    color: #8888a8;
  }
  .eyebrow b { color: #e8e8f0; font-weight: 600; }
  .eyebrow .d { color: #7dcfff; }
  .mark-sm { width: 28px; height: 28px; }
  .meta {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    font: 400 18px/1 'IBM Plex Mono', monospace;
    color: #8888a8;
  }
  .badge {
    padding: 8px 14px;
    border: 1px solid #333344;
    background: #08080e;
    color: #e8e8f0;
  }
  .badge-ok { border-color: rgba(158, 206, 106, 0.55); color: #9ece6a; }
  .lang { display: inline-flex; align-items: center; gap: 10px; color: #e8e8f0; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${dot}; }
  h1 {
    font-size: 84px;
    font-weight: 700;
    line-height: 1.02;
    letter-spacing: -0.03em;
    color: #ffffff;
    margin-bottom: 24px;
  }
  .summary {
    max-width: 820px;
    font-size: 28px;
    line-height: 1.42;
    color: #8888a8;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    font: 400 17px/1 'IBM Plex Mono', monospace;
  }
  .chip {
    padding: 10px 14px;
    border: 1px solid #333344;
    background: #08080e;
    color: #7dcfff;
  }
</style>
<div class="grid"></div>
<div class="topline"></div>
<div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
<svg class="mark-deco" viewBox="0 0 64 64" fill="none">
  <path fill="#ffffff" d="M8 8H42L32 18H18V56H8Z" />
  <path fill="#ffffff" d="M49 8H56V56H46V25L26 45V31Z" />
  <rect fill="#7dcfff" x="26" y="48" width="12" height="8" />
</svg>
<main>
  <p class="eyebrow">
    <svg class="mark-sm" viewBox="0 0 64 64" fill="none">
      <path fill="#ffffff" d="M8 8H42L32 18H18V56H8Z" />
      <path fill="#ffffff" d="M49 8H56V56H46V25L26 45V31Z" />
      <rect fill="#7dcfff" x="26" y="48" width="12" height="8" />
    </svg>
    <span><b>ralvarez<span class="d">.</span>dev</b> / projects / ${esc(slug)}</span>
  </p>
  <div>
    <div class="meta">
      <span class="lang"><i class="dot"></i>${esc(data.lang ?? "")}</span>
      <span class="badge">${esc(data.category ?? "project")}</span>
      <span class="badge ${data.status === "active" ? "badge-ok" : ""}">${esc(data.status ?? "")}</span>
      <span class="badge">${esc(sourceBadge)}</span>
    </div>
    <h1>${esc(data.name ?? slug)}</h1>
    <p class="summary">${esc(summary)}</p>
  </div>
  <div class="chips">
    ${tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}
  </div>
</main>`;
}

function buildProjectOgCards() {
  mkdirSync(OG_DIR, { recursive: true });
  const files = readdirSync(PROJECTS_DIR).filter((f) => f.endsWith(".md")).sort();
  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    const raw = readFileSync(join(PROJECTS_DIR, file), "utf8");
    const match = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!match) continue;
    const data = parseYaml(match[1]) ?? {};
    const htmlPath = join(work, `og-${slug}.html`);
    writeFileSync(htmlPath, projectCardHtml(slug, data));
    writeFileSync(join(OG_DIR, `${slug}.png`), shot(pathToFileURL(htmlPath).href, 1200, 630));
  }
  return files.length;
}

try {
  const sizes = [16, 32, 48];
  writeFileSync(
    join(PUBLIC, "favicon.ico"),
    ico(sizes.map((size) => ({ size, data: icon(size, { transparent: true }) }))),
  );
  writeFileSync(join(PUBLIC, "apple-touch-icon.png"), icon(180, { transparent: false }));
  writeFileSync(join(PUBLIC, "og.png"), shot(pathToFileURL(join(ROOT, "scripts/assets/og.html")).href, 1200, 630));
  const count = buildProjectOgCards();
  console.log(`  public/favicon.ico, apple-touch-icon.png, og.png, og/*.png (${count} projects)`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
