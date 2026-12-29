#!/usr/bin/env node
/**
 * Repeatable browser verification gate for built dist/ using Node 22 native
 * WebSocket + headless Chromium CDP (zero Playwright package dependency).
 * Checks horizontal overflow, console/page/network errors, >=24px interactive
 * targets, JS-off readability, and real axe-core WCAG 2.2 AA rules at 1440px and 390px.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

const DIST = resolve("dist");
if (!existsSync(DIST)) {
  console.error("dist/ missing — run pnpm build first");
  process.exit(1);
}

const SKIP_AXE = process.argv.includes("--no-axe");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const ROUTES = [
  "/",
  "/projects",
  "/projects/uns-platform",
  "/projects/ralvafi",
  "/projects/vtitan",
  "/projects/wro-fe-2027",
  "/robotics",
  "/colophon",
  "/now",
  "/about",
  "/play/tmux",
  "/memorial",
  "/writing",
  "/404.html",
];
const NOJS_ROUTES = ["/", "/colophon", "/robotics", "/now", "/projects", "/projects/uns-platform", "/projects/ralvafi"];
const VIEWPORTS = [
  [1440, 900],
  [768, 1024],
  [390, 844],
  [320, 740],
];

function findChrome() {
  const candidates = [process.env.CHROME].filter(Boolean);
  const pwDir = join(homedir(), ".cache/ms-playwright");
  if (existsSync(pwDir)) {
    for (const dir of readdirSync(pwDir).sort().reverse()) {
      const bin = join(pwDir, dir, "chrome-linux64/chrome");
      if (existsSync(bin)) candidates.push(bin);
    }
  }
  for (const bin of ["chromium", "chromium-browser", "google-chrome", "chrome-headless-shell"]) {
    candidates.push(bin);
  }
  for (const bin of candidates) {
    if (bin.startsWith("/") && existsSync(bin)) return bin;
  }
  throw new Error("No Chromium binary found. Set CHROME=/path/to/chrome.");
}

function resolveAxe() {
  if (SKIP_AXE) return "";
  try {
    const require = createRequire(import.meta.url);
    return readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  } catch {
    /* Fall through to pnpm store lookup under strict hoisting. */
  }
  const pnpmDir = resolve("node_modules/.pnpm");
  if (existsSync(pnpmDir)) {
    const match = readdirSync(pnpmDir).find((d) => d.startsWith("axe-core@"));
    if (match) {
      const candidate = join(pnpmDir, match, "node_modules/axe-core/axe.min.js");
      if (existsSync(candidate)) return readFileSync(candidate, "utf8");
    }
  }
  throw new Error("axe-core not found (pass --no-axe to skip explicitly).");
}

function waitForHttp(url, tries = 40) {
  return new Promise((res, rej) => {
    const attempt = (n) => {
      http
        .get(url, (r) => {
          r.resume();
          if ((r.statusCode ?? 500) < 400) res();
          else if (n > 0) setTimeout(() => attempt(n - 1), 150);
          else rej(new Error(`HTTP ${r.statusCode} for ${url}`));
        })
        .on("error", () => (n > 0 ? setTimeout(() => attempt(n - 1), 150) : rej(new Error(`Timeout for ${url}`))));
    };
    attempt(tries);
  });
}

function cdpSend(ws, id, method, params = {}) {
  return new Promise((res, rej) => {
    const onMsg = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener("message", onMsg);
        if (msg.error) rej(new Error(JSON.stringify(msg.error)));
        else res(msg.result);
      }
    };
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

const chrome = findChrome();
const axeSource = resolveAxe();
const tmpDir = mkdtempSync(join(tmpdir(), "rd-visual-"));
const portDebug = 9220 + Math.floor(Math.random() * 200);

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
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    `--remote-debugging-port=${portDebug}`,
    `--user-data-dir=${tmpDir}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

const failures = [];
try {
  await waitForHttp(`http://127.0.0.1:${portDebug}/json/version`);
  const target = await (await fetch(`http://127.0.0.1:${portDebug}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let nextId = 1;
  const send = (method, params) => cdpSend(ws, nextId++, method, params);
  const errors = [];
  const badNet = [];
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === "Runtime.exceptionThrown") errors.push(`pageerror: ${msg.params.exceptionDetails.text}`);
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
      errors.push(`console.error: ${msg.params.entry.text}`);
    }
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
      badNet.push(`${msg.params.response.status} ${msg.params.response.url}`);
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });

  const evalJs = async (expression) => {
    const res = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text);
    return res.result.value;
  };

  for (const [width, height] of VIEWPORTS) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 640,
    });
    for (const route of ROUTES) {
      errors.length = 0;
      badNet.length = 0;
      await send("Page.navigate", { url: `${base}${route}` });
      await new Promise((r) => setTimeout(r, 350));
      const check = await evalJs(`(() => {
        const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
        const small = [...document.querySelectorAll("a,button,[role=button],[role=tab]")].filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && (r.width < 24 || r.height < 24);
        }).map((el) => ({ tag: el.tagName, text: (el.textContent || "").trim().slice(0, 28), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }));
        return { overflow, small };
      })()`);
      if (check.overflow) failures.push(`${route} @ ${width}px: horizontal overflow`);
      for (const s of check.small) {
        failures.push(`${route} @ ${width}px: small target ${s.tag} "${s.text}" (${s.w}x${s.h})`);
      }
      if (axeSource && (width === 1440 || width === 390)) {
        await evalJs(`${axeSource}\ntrue;`);
        const violations = await evalJs(`(async () => {
          const res = await globalThis.axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"] }
          });
          return res.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" "))
          }));
        })()`);
        for (const v of violations) {
          failures.push(`${route} @ ${width}px axe [${v.id}] (${v.impact}): ${v.help} -> ${v.nodes.join(" | ")}`);
        }
      }
      for (const e of errors) failures.push(`${route} @ ${width}px ${e}`);
      for (const n of badNet) failures.push(`${route} @ ${width}px HTTP ${n}`);
    }
  }

  // Scrolled Console dialog visibility regression check on /.
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/` });
  await new Promise((r) => setTimeout(r, 350));
  const consoleCheck = await evalJs(`(async () => {
    window.scrollTo({ top: 1800, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 150));
    const btn = document.querySelector("[data-fxc-launch]");
    if (!btn) return { error: "missing [data-fxc-launch]" };
    btn.click();
    await new Promise((r) => setTimeout(r, 350));
    const d = document.querySelector("dialog[data-fxc]");
    if (!d) return { error: "missing dialog[data-fxc]" };
    const cs = getComputedStyle(d);
    const rect = d.getBoundingClientRect();
    const res = {
      open: d.open,
      position: cs.position,
      top: rect.top,
      bottom: rect.bottom,
      vh: window.innerHeight,
    };
    d.close();
    return res;
  })()`);
  if (consoleCheck.error) {
    failures.push(`/ console dialog: ${consoleCheck.error}`);
  } else if (
    !consoleCheck.open ||
    consoleCheck.position !== "fixed" ||
    consoleCheck.top < 0 ||
    consoleCheck.bottom > consoleCheck.vh
  ) {
    failures.push(`/ console dialog off-screen or mispositioned: ${JSON.stringify(consoleCheck)}`);
  }

  // Verify every palette changes computed --bg/--accent and data-font="inter" overrides "ibm".
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/` });
  await new Promise((r) => setTimeout(r, 350));
  const tokenCheck = await evalJs(`(() => {
    const palettes = ["monochrome", "tokyo-night", "catppuccin-mocha", "nord", "dracula", "gruvbox-dark", "everforest-dark", "blade-runner", "synthwave", "cyberpunk-2077"];
    const root = document.documentElement;
    const seen = {};
    for (const id of palettes) {
      root.setAttribute("data-theme", id);
      const cs = getComputedStyle(root);
      seen[id] = cs.getPropertyValue("--bg").trim() + "|" + cs.getPropertyValue("--accent").trim();
    }
    root.setAttribute("data-theme", "monochrome");
    root.setAttribute("data-font", "ibm");
    const ibm = getComputedStyle(root).getPropertyValue("--font-sans").trim();
    root.setAttribute("data-font", "inter");
    const inter = getComputedStyle(root).getPropertyValue("--font-sans").trim();
    root.setAttribute("data-font", "ibm");
    return { seen, ibm, inter };
  })()`);
  const uniquePalettes = new Set(Object.values(tokenCheck.seen));
  if (uniquePalettes.size !== 10) {
    failures.push(`/ tokens.css cascade bug: expected 10 unique palette pairs, got ${uniquePalettes.size}: ${JSON.stringify(tokenCheck.seen)}`);
  }
  if (!tokenCheck.inter.includes("Inter") || tokenCheck.inter === tokenCheck.ibm) {
    failures.push(`/ tokens.css font cascade bug: ibm="${tokenCheck.ibm}", inter="${tokenCheck.inter}"`);
  }

  // Verify active Explorer contrast across key palettes on /projects.
  if (axeSource) {
    await send("Page.navigate", { url: `${base}/projects` });
    await new Promise((r) => setTimeout(r, 350));
    await evalJs(`${axeSource}\ntrue;`);
    for (const id of ["monochrome", "tokyo-night", "nord", "gruvbox-dark", "everforest-dark", "synthwave"]) {
      await evalJs(`document.documentElement.setAttribute("data-theme", ${JSON.stringify(id)})`);
      await new Promise((r) => setTimeout(r, 200));
      const violations = await evalJs(`(async () => {
        const res = await globalThis.axe.run(document, {
          runOnly: { type: "rule", values: ["color-contrast"] }
        });
        return res.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" "))
        }));
      })()`);
      for (const v of violations) {
        failures.push(`/projects (${id}) axe [${v.id}] (${v.impact}): ${v.nodes.join(" | ")}`);
      }
    }
    await evalJs(`document.documentElement.setAttribute("data-theme", "monochrome")`);
  }

  // Real wheel-scroll regression check across desktop routes (catches overscroll/overflow scroll traps).
  const WHEEL_ROUTES = [
    "/",
    "/projects",
    "/projects/ralvafi",
    "/projects/uns-platform",
    "/projects/klevor",
    "/projects/vtitan",
    "/projects/wro-fe-2027",
    "/robotics",
    "/colophon",
    "/about",
  ];
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const route of WHEEL_ROUTES) {
    await send("Page.navigate", { url: `${base}${route}` });
    await new Promise((r) => setTimeout(r, 400));
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape" });
    await new Promise((r) => setTimeout(r, 150));
    const pre = await evalJs(`({ sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight, y: window.scrollY })`);
    if (pre.sh <= pre.ch + 80) continue;
    await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: 400 });
    await new Promise((r) => setTimeout(r, 250));
    const afterY = await evalJs("window.scrollY");
    if (afterY <= pre.y) {
      failures.push(`${route} @ 1440px: mouseWheel failed to scroll document (scrollY ${pre.y} -> ${afterY}, height ${pre.sh}/${pre.ch})`);
    }
  }

  // JS-off readability smoke check + default ThemePicker SSR label.
  await send("Emulation.setScriptExecutionDisabled", { value: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  for (const route of NOJS_ROUTES) {
    await send("Page.navigate", { url: `${base}${route}` });
    await new Promise((r) => setTimeout(r, 200));
    const check = await evalJs(`(() => ({
      len: document.body.innerText.trim().length,
      picker: document.querySelector("[data-current-theme]")?.textContent?.trim() ?? null,
    }))()`);
    if (check.len < 40) failures.push(`${route} (JS off): insufficient body text (${check.len})`);
    if (route === "/" && check.picker && check.picker !== "Monochrome") {
      failures.push(`/ (JS off): stale ThemePicker SSR label "${check.picker}" (expected "Monochrome")`);
    }
  }

  ws.close();
} finally {
  try {
    browser.kill("SIGTERM");
  } catch {
    /* ignore */
  }
  await new Promise((r) => setTimeout(r, 350));
  rmSync(tmpDir, { recursive: true, force: true });
  server.close();
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(
  `verify-visual: ${ROUTES.length} routes x ${VIEWPORTS.length} viewports + ${NOJS_ROUTES.length} JS-off + ${axeSource ? "axe-core WCAG 2.2 AA" : "no-axe"} passed`,
);
