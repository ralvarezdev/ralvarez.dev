#!/usr/bin/env node
/**
 * Repeatable browser verification gate for built dist/ across 1440/768/390/320px.
 * Checks horizontal overflow, console/page errors, <24px interactive targets,
 * JS-off readability, reduced motion, and critical/serious axe-core violations.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";

const DIST = resolve("dist");
if (!existsSync(DIST)) {
  console.error("dist/ missing — run pnpm build first");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const ROUTES = ["/", "/projects", "/projects/uns-platform", "/robotics", "/colophon", "/about"];
const VIEWPORTS = [
  [1440, 900],
  [768, 1024],
  [390, 844],
  [320, 740],
];

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(process.env.HOME ?? "", ".cache/ms-playwright");
  const dir = existsSync(cache)
    ? readdirSync(cache)
        .filter((d) => d.startsWith("chromium-"))
        .sort()
        .pop()
    : undefined;
  const cached = dir ? ["chrome-linux64/chrome", "chrome-linux/chrome"].map((exe) => join(cache, dir, exe)) : [];
  return [...cached, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find((p) => existsSync(p));
}

const { chromium } = await import("playwright-core").catch(() => ({ chromium: null }));
if (!chromium) {
  console.error("playwright-core not installed — cannot run browser gate");
  process.exit(1);
}

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const server = http.createServer((req, res) => {
  const reqPath = (req.url ?? "/").split("?")[0];
  let file = join(DIST, reqPath === "/" ? "index.html" : reqPath);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    const nested = join(file, "index.html");
    file = existsSync(nested) ? nested : join(DIST, "404.html");
  }
  res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;
const executablePath = findChrome();
const browser = await chromium.launch(executablePath ? { executablePath } : undefined);
const failures = [];

try {
  for (const [width, height] of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
    });
    for (const route of ROUTES) {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) failures.push(`${route} @ ${width}px: horizontal overflow`);

      const smallTargets = await page.evaluate(() => {
        const selector = 'a, button, input, select, textarea, [role="button"], [role="option"], summary';
        const bad = [];
        for (const el of document.querySelectorAll(selector)) {
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          // WCAG 2.5.8 inline exception: text links flowing inside prose paragraphs or list items.
          if (el.tagName === "A" && el.closest("p, li, dd, blockquote") && style.display === "inline") continue;
          if (rect.width < 24 || rect.height < 24) {
            const label = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40);
            bad.push(`${el.tagName.toLowerCase()} "${label}" (${Math.round(rect.width)}x${Math.round(rect.height)}px)`);
          }
        }
        return bad;
      });
      for (const hit of smallTargets) {
        failures.push(`${route} @ ${width}px: target <24px: ${hit}`);
      }

      if (width === 1440 || width === 390) {
        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(() => globalThis.axe.run());
        for (const v of results.violations) {
          if (v.impact === "critical" || v.impact === "serious") {
            failures.push(`${route} @ ${width}px axe [${v.impact}:${v.id}]: ${v.help} (${v.nodes.length} node(s))`);
          }
        }
      }
    }
    for (const e of errors) failures.push(`${width}px ${e}`);
    await context.close();
  }

  // JS-off readability smoke check.
  const noJs = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  for (const route of ["/", "/colophon", "/robotics", "/projects/uns-platform"]) {
    await noJsPage.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
    const len = await noJsPage.evaluate(() => document.body.innerText.trim().length);
    if (len < 40) failures.push(`${route} (JS off): insufficient body text (${len})`);
  }
  await noJs.close();
} finally {
  await browser.close();
  server.close();
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`verify-visual: ${ROUTES.length} routes x ${VIEWPORTS.length} viewports + axe (1440/390) + targets + JS-off passed`);
