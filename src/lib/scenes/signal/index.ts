/**
 * The name as a particle field ("Signal"): it is scanned left to right,
 * decodes out of noise, locks in, and then stays alive under the pointer.
 *
 * This file wires the pieces together:
 *   build.ts    name -> layout -> particles, and the timeline
 *   sim.ts      scan, decode, lock, tilt, pointer, glitch
 *   render.ts   sprites, scan line, bloom
 * and the kit supplies the loop, sizing, pausing, ?freeze and reduced motion.
 *
 * Expected markup inside `root` (see NameSignal.astro):
 *   canvas[data-sig-canvas]        required, absolutely fills `root`
 *   [data-sig-zone]                required, holds the real <h1>; sized to the name
 *   [data-sig-tag]                 optional, the tagline, typed in per character
 *   [data-sig-loc]                 optional, fades in after the tagline
 *   [data-sig-phase] [data-sig-ptr] [data-sig-clock]   optional HUD readouts
 */

import { createStage, fontMono, motion, readPalette, type Stage } from "../../fx";
import { requireEl, type SceneHandle } from "../mount";
import { buildParticles, type Layout, layoutName, SCAN_END, TIMELINE } from "./build";
import { createSignalRenderer } from "./render";
import { createSignalSim, type Pointer, type SignalSim } from "./sim";

export interface SignalProps {
  identity: { name: string; location: string };
  /** Sits inside a page: smaller, fewer particles, no tagline or HUD. */
  compact?: boolean;
}

export type SignalScene = SceneHandle;

/** Where the HUD clock reads. The site's owner lives in Maracaibo (UTC-4, no DST). */
const CLOCK_ZONE = "America/Caracas";
const SANS_FALLBACK = "Inter, 'Helvetica Neue', Arial, system-ui, sans-serif";

export function mountSignal(root: HTMLElement, props: SignalProps): SignalScene {
  const q = <T extends HTMLElement>(sel: string): T => requireEl<T>(root, sel, "signal scene");
  const opt = <T extends HTMLElement>(sel: string): T | null => root.querySelector<T>(sel);
  const canvas = q<HTMLCanvasElement>("canvas[data-sig-canvas]");
  const zone = q("[data-sig-zone]");
  const tag = opt("[data-sig-tag]");
  const loc = opt("[data-sig-loc]");
  const phaseEl = opt("[data-sig-phase]");
  const ptrEl = opt("[data-sig-ptr]");
  const clockEl = opt("[data-sig-clock]");
  const compact = props.compact ?? false;

  const renderer = createSignalRenderer();
  const pointer: Pointer = { on: false, x: 0, y: 0 };
  let sim: SignalSim | null = null;
  let layout: Layout | null = null;

  // tagline: real text stays in the DOM, revealed per character
  const chars: HTMLElement[] = [];
  const caret = document.createElement("span");
  caret.className = "sig-caret";
  caret.setAttribute("aria-hidden", "true");
  let typed = -1;
  if (tag) {
    const text = (tag.textContent ?? "").trim();
    tag.textContent = "";
    for (const w of text.split(/( )/)) {
      if (w === " ") {
        tag.append(" ");
        continue;
      }
      const word = document.createElement("span");
      word.style.whiteSpace = "nowrap";
      for (const ch of w) {
        const s = document.createElement("span");
        s.className = "sig-c";
        s.textContent = ch;
        word.append(s);
        chars.push(s);
      }
      tag.append(word);
    }
  }
  root.classList.add("sig-ready");

  function setTyped(n: number): void {
    const k = Math.max(0, Math.min(chars.length, n));
    if (k === typed || !chars.length) return;
    chars.forEach((c, i) => c.classList.toggle("on", i < k));
    if (k < chars.length) chars[k]!.before(caret);
    else chars[k - 1]!.after(caret);
    typed = k;
  }

  // HUD
  const city = props.identity.location.split(",")[0]!.trim().toUpperCase();
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: CLOCK_ZONE,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const tick = (): void => {
    if (clockEl) clockEl.textContent = `${city} · ${fmt.format(new Date())}`;
  };
  tick();
  const clockTimer = clockEl ? window.setInterval(tick, 1000) : 0;
  let lastHud = -1;
  const nf = new Intl.NumberFormat("en-US");

  function ui(t: number, still: boolean): void {
    const typedAt = TIMELINE.typeStart + chars.length / TIMELINE.typeCps;
    setTyped(still ? chars.length : Math.floor((t - TIMELINE.typeStart) * TIMELINE.typeCps));
    loc?.classList.toggle("in", still || t > typedAt + 0.2);
    const now = performance.now();
    if (now - lastHud > 250 || lastHud < 0 || still) {
      lastHud = now;
      if (phaseEl) {
        phaseEl.textContent =
          t < TIMELINE.scanStart ? "BOOT" : t < SCAN_END ? "SCAN" : t < TIMELINE.lockEnd ? "DECODE" : "LOCKED";
      }
      if (ptrEl && sim) {
        const xy = pointer.on
          ? `${String(Math.round(pointer.x)).padStart(4, "0")}:${String(Math.round(pointer.y)).padStart(4, "0")}`
          : "----:----";
        ptrEl.textContent = `PTR ${xy} · ${nf.format(sim.p.n)} PTS`;
      }
    }
  }

  // stage (throttles idle draw cadence to ~30fps once locked and pointer is inactive)
  let lastIdleDraw = 0;
  let lastPulseAt = -10;
  let simTime = 0;
  const stage: Stage = createStage({
    canvas,
    host: root,
    maxFps: 60,
    maxDpr: compact ? 1.5 : 2,
    restTime: TIMELINE.rest,
    waitForFonts: true,
    build(sc) {
      const pal = readPalette();
      renderer.setPalette([pal.accent, pal["accent-2"], pal["accent-3"], pal.fg], fontMono());
      const sans = getComputedStyle(root).getPropertyValue("--font-sans").trim() || SANS_FALLBACK;
      layout = layoutName(props.identity.name, sc.width, sans, { compact, viewH: window.innerHeight });
      if (zone.style.height !== `${layout.zoneH}px`) zone.style.height = `${layout.zoneH}px`;
      const sr = root.getBoundingClientRect();
      const zr = zone.getBoundingClientRect();
      const left0 = compact ? 0 : (sc.width - layout.rw) / 2;
      const y0 = zr.top - sr.top + layout.padY - 2;
      const p = buildParticles(layout, sc.width, sc.height, left0, y0, compact ? 0.7 : 1, compact);
      sim = createSignalSim(p, { W: sc.width, H: sc.height, pointer, still: () => sc.still });
      renderer.resize(sc.canvas, p.grid, sc.dpr);
    },
    update(t, dt) {
      simTime = t;
      const idle = !pointer.on && t > TIMELINE.lockEnd + 0.5 && t - lastPulseAt > 1.2;
      if (idle) {
        const now = performance.now();
        if (now - lastIdleDraw < 32) return;
        lastIdleDraw = now;
      }
      sim?.update(t, dt);
    },
    onTheme() {
      const pal = readPalette();
      renderer.setPalette([pal.accent, pal["accent-2"], pal["accent-3"], pal.fg], fontMono());
    },
    draw(sc, t) {
      if (!sim) return;
      renderer.draw(sc, sim, t);
      ui(t, sc.still);
    },
  });

  const onMove = (e: PointerEvent): void => {
    const r = root.getBoundingClientRect();
    pointer.on = true;
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
  };
  const onLeave = (): void => {
    pointer.on = false;
  };
  const onDown = (e: PointerEvent): void => {
    if ((e.target as Element | null)?.closest("a, button, input, summary, details")) return;
    const r = root.getBoundingClientRect();
    lastPulseAt = simTime;
    sim?.pulse(e.clientX - r.left, e.clientY - r.top);
  };
  const replayBtn = opt<HTMLButtonElement>("[data-sig-replay]");
  const pauseBtn = opt<HTMLButtonElement>("[data-sig-pause]");
  const onReplay = (): void => {
    if (motion.reduced()) return;
    stage.seek(0);
    stage.redraw();
  };
  const syncPause = (): void => {
    if (pauseBtn) pauseBtn.textContent = motion.reduced() ? "Resume motion" : "Pause motion";
  };
  const onPause = (): void => {
    motion.setOverride(!motion.reduced());
    syncPause();
  };
  const unsubMotion = pauseBtn ? motion.subscribe(syncPause) : () => {};
  syncPause();

  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  replayBtn?.addEventListener("click", onReplay);
  pauseBtn?.addEventListener("click", onPause);

  stage.start();
  return {
    destroy() {
      stage.destroy();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      replayBtn?.removeEventListener("click", onReplay);
      pauseBtn?.removeEventListener("click", onPause);
      unsubMotion();
      if (clockTimer) clearInterval(clockTimer);
    },
  };
}
