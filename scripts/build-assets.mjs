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
    `<!doctype html><style>*{margin:0}html,body{width:${size}px;height:${size}px;background:${transparent ? "transparent" : "#07080f"};overflow:hidden}img{display:block;width:${size}px;height:${size}px}</style><img src="${svg}">`,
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
  const interUrl = pathToFileURL(
    join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"),
  ).href;
  const monoUrl = pathToFileURL(
    join(ROOT, "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"),
  ).href;
  const primaryLang = String(data.lang ?? "").split(",")[0].trim();
  const dot = LANG_COLORS[primaryLang] ?? "#7aa2f7";
  const summary = String(data.summary ?? "").replace(/\s+/g, " ").trim();
  const tags = Array.isArray(data.tags) ? data.tags.slice(0, 6) : [];
  const sourceBadge = data.source === "private" ? "source: private" : "public";
  return `<!doctype html>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'Inter'; font-weight: 100 900; src: url('${interUrl}') format('woff2-variations'); }
  @font-face { font-family: 'JetBrains Mono'; font-weight: 100 800; src: url('${monoUrl}') format('woff2-variations'); }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative;
    background:
      radial-gradient(ellipse 64% 72% at 86% 24%, rgba(125, 207, 255, 0.14), transparent 70%),
      radial-gradient(ellipse 52% 60% at 14% 88%, rgba(187, 154, 247, 0.12), transparent 68%),
      #07080f;
    color: #c0caf5;
    font-family: 'Inter', sans-serif;
  }
  .grid {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(136, 146, 200, 0.18) 1px, transparent 1px);
    background-size: 28px 28px;
  }
  .corner { position: absolute; width: 48px; height: 48px; border: 0 solid #7aa2f7; }
  .tl { top: 36px; left: 36px; border-top-width: 3px; border-left-width: 3px; }
  .tr { top: 36px; right: 36px; border-top-width: 3px; border-right-width: 3px; }
  .bl { bottom: 36px; left: 36px; border-bottom-width: 3px; border-left-width: 3px; }
  .br { bottom: 36px; right: 36px; border-bottom-width: 3px; border-right-width: 3px; }
  .hex-deco { position: absolute; right: 86px; top: 155px; width: 220px; height: 190px; opacity: 0.22; }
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
    font: 600 20px/1 'JetBrains Mono', monospace;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8892c8;
  }
  .hex-mark { width: 28px; height: 24px; }
  .meta {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    font: 500 18px/1 'JetBrains Mono', monospace;
    color: #8892c8;
  }
  .badge {
    padding: 8px 14px;
    border: 1px solid #3a3f62;
    background: #0c0e1a;
    color: #c0caf5;
  }
  .badge-ok { border-color: rgba(158, 206, 106, 0.55); color: #9ece6a; }
  .lang { display: inline-flex; align-items: center; gap: 10px; color: #c0caf5; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${dot}; }
  h1 {
    font-size: 84px;
    font-weight: 700;
    line-height: 1.02;
    letter-spacing: -0.03em;
    color: #c0caf5;
    margin-bottom: 24px;
  }
  .summary {
    max-width: 820px;
    font-size: 28px;
    line-height: 1.42;
    color: #8892c8;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    font: 500 17px/1 'JetBrains Mono', monospace;
  }
  .chip {
    padding: 10px 14px;
    border: 1px solid #3a3f62;
    background: #0c0e1a;
    color: #7dcfff;
  }
</style>
<div class="grid"></div>
<div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
<svg class="hex-deco" viewBox="0 0 220 190" fill="none">
  <polygon points="58,6 162,6 214,95 162,184 58,184 6,95" stroke="#7aa2f7" stroke-width="2" />
  <polygon points="72,30 148,30 186,95 148,160 72,160 34,95" stroke="#7dcfff" stroke-width="1.5" stroke-dasharray="6 5" />
</svg>
<main>
  <p class="eyebrow">
    <svg class="hex-mark" viewBox="0 0 28 24" fill="none"><polygon points="7,1 21,1 27,12 21,23 7,23 1,12" fill="#7aa2f7" /></svg>
    ralvarez.dev / projects / ${esc(slug)}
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
