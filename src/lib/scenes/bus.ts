/**
 * The bus scene: an interactive 3D diagram of a hexagonal architecture on a
 * NATS message bus, drawn on a 2D canvas.
 *
 * This file only wires the pieces together:
 *   bus-model.ts     the architecture as data (nodes, roles, links)
 *   bus-geometry.ts  solids and packet routes derived from that data
 *   bus-sim.ts       the decorative packets
 *   bus-render.ts    painting, highlight state and labels
 *   bus-pick.ts      hit-testing against the last projected frame
 *   ../fx/orbit.ts   drag, wheel, pinch and keyboard on the kit camera
 * and the kit supplies the loop, sizing, pausing, ?freeze and reduced motion.
 *
 * Expected markup inside `root` (see BusScene.astro):
 *   [data-bus-viewport]            required: focusable element that receives input
 *     canvas[data-bus-canvas]      required
 *     [data-bus-tip]               optional tooltip with [data-tip-name|role|summary] children
 *   [data-node="<id>"]             optional legend buttons, the keyboard path to highlight
 *   [data-bus-rate] [data-bus-rate-out]   optional range: packet rate and its readout
 *   [data-bus-auto] [data-bus-reset]      optional buttons
 *   [data-bus-yaw|pitch|zoom]      optional camera readouts
 *
 * Verification aids: ?freeze=<s> (kit), ?hover=<node id> pins a highlight.
 *
 * Interaction while the scene is a still frame (reduced motion, ?freeze): the
 * kit's loop is not running then, so a small pump here redraws only while
 * something is moving (inertia, easing, a highlight) and stops when it settles.
 */

import { createCamera, createStage, motion, queryParams, readPalette, STORE, type Stage, storage } from "../fx";
import { createOrbit, type Orbit, wrapAngle } from "../fx/orbit";
import { buildDiagram } from "./bus-ascii/diagram";
import { type AsciiFlow, mountAsciiFlow } from "./bus-ascii/flow";
import { buildGeometry } from "./bus-geometry";
import { ARCHITECTURE, type Architecture, neighboursOf, ROLE_LABEL, TONE_TOKEN } from "./bus-model";
import { pickNode } from "./bus-pick";
import { createBusRenderer } from "./bus-render";
import { type BusSim, createBusSim } from "./bus-sim";
import { requireEl, type SceneHandle } from "./mount";

export interface BusOptions {
  /** Swap the picture by passing another architecture. Defaults to the one in bus-model.ts. */
  architecture?: Architecture;
  /** Packet rate multiplier to start at. The range input, if present, overrides it. */
  rate?: number;
}

export type BusScene = SceneHandle;

/** World distance of the camera at zoom 1, and what 1 world unit measures on screen there. */
const HOME_DIST = 30;
const HOME = { yaw: 0.3, pitch: 0.7, dist: HOME_DIST } as const;
const LIMITS = { minPitch: 0.22, maxPitch: 1.3, minDist: 14, maxDist: 50 } as const;
/** Seconds simulated before t = 0, so the first frame already has packets in flight. */
const WARMUP = 8;
const WARMUP_STEP = 1 / 60;
/** Fixed moment shown when motion is reduced and no ?freeze is given. */
const REST_TIME = 3.5;

const required = <T extends Element>(root: ParentNode, selector: string): T => requireEl<T>(root, selector, "bus");

export function mountBus(root: HTMLElement, opts: BusOptions = {}): BusScene {
  const viewport = required<HTMLElement>(root, "[data-bus-viewport]");
  const canvas = required<HTMLCanvasElement>(viewport, "canvas[data-bus-canvas]");
  const tip = viewport.querySelector<HTMLElement>("[data-bus-tip]");
  const rateInput = root.querySelector<HTMLInputElement>("[data-bus-rate]");
  const rateOut = root.querySelector<HTMLElement>("[data-bus-rate-out]");
  const autoButton = root.querySelector<HTMLButtonElement>("[data-bus-auto]");
  const resetButton = root.querySelector<HTMLButtonElement>("[data-bus-reset]");
  const presetButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-bus-preset]")];
  const telName = root.querySelector<HTMLElement>("[data-tel-name]");
  const telFlow = root.querySelector<HTMLElement>("[data-tel-flow]");
  const readout = {
    yaw: root.querySelector<HTMLElement>("[data-bus-yaw]"),
    pitch: root.querySelector<HTMLElement>("[data-bus-pitch]"),
    zoom: root.querySelector<HTMLElement>("[data-bus-zoom]"),
  };

  const arch = opts.architecture ?? ARCHITECTURE;
  const nodes = new Map(arch.nodes.map((n) => [n.id, n] as const));
  const geo = buildGeometry(arch);
  const renderer = createBusRenderer(geo);
  const cam = createCamera({ ...HOME, target: [0, geo.targetY, 0] });
  const forced = queryParams().get("hover");

  let sim: BusSim = createBusSim(geo.routes);
  let warmed = false;
  let rate = opts.rate ?? 1;
  let auto = true;
  let pump = 0;
  let pumpLast = 0;
  let hoverId: string | null = null;
  let focusId: string | null = null;
  let pinId: string | null = null;

  const coarse = matchMedia("(pointer: coarse)").matches;

  /* camera */

  const orbit: Orbit = createOrbit(viewport, cam, {
    home: HOME,
    limits: LIMITS,
    // A slow pendulum around wherever the user left the camera. A full turn would put the
    // flow right-to-left half the time, which reads worse.
    sway: { amplitude: 0.34, rate: 0.13, idleAfter: 2.5, ease: 2 },
    // The scene sits in a scrolling page: do not steal the wheel or a vertical swipe from it.
    wheel: "focused",
    touchAction: coarse ? "pan-y" : "none",
    onChange: () => wake(),
    onHover(x, y) {
      if (forced) return;
      const id = pickNode(renderer.items, x, y);
      if (id !== hoverId) {
        hoverId = id;
        applyActive();
      }
    },
    onHoverEnd() {
      if (forced || hoverId === null) return;
      hoverId = null;
      applyActive();
    },
    onTap(x, y, e) {
      // Touch has no hover: a tap pins a node instead.
      if (e.pointerType === "mouse") return;
      const id = pickNode(renderer.items, x, y);
      pinId = id === pinId ? null : id;
      applyActive();
    },
  });

  /** Fit the diagram to the box and aim the camera at it. */
  function layoutCamera(width: number, height: number): void {
    const narrow = width < 721;
    const unit = Math.min(width / (narrow ? 27 : 31.5), height / 12);
    cam.focal = unit * HOME_DIST; // 1 world unit = `unit` px at the home distance
    cam.cx = width * 0.5;
    cam.cy = height * 0.44;
  }

  /* one tick of everything that is not the packet stream */

  /** Returns true while something is still moving. `live` is false for the interaction pump. */
  function tick(dt: number, live: boolean): boolean {
    const moving = orbit.update(dt, { sway: live && auto && !motion.reduced() });
    orbit.apply();
    renderer.stepVisuals(dt, live);
    if (live) renderer.pulseFrom(sim.packets);
    return moving || !renderer.settled();
  }

  /* stage */

  const stage: Stage = createStage({
    canvas,
    host: viewport,
    maxFps: 60,
    restTime: REST_TIME,
    waitForFonts: true,
    build(sc) {
      renderer.setPalette(readPalette());
      layoutCamera(sc.width, sc.height);
      // Live, the stream survives a resize. Still, the kit replays from t = 0 on every
      // build, so the stream (and the sway) start over to give the same picture each time.
      if (sc.still || !warmed) {
        sim = createBusSim(geo.routes);
        for (let t = 0; t < WARMUP; t += WARMUP_STEP) sim.step(WARMUP_STEP, rate);
        orbit.rewindIdle();
        warmed = true;
      }
      syncControls();
    },
    update(_t, dt) {
      sim.step(dt, rate);
      tick(dt, true);
    },
    draw({ ctx }) {
      renderer.draw(ctx, cam, sim.packets);
      placeTip();
      writeReadout();
    },
    onTheme() {
      renderer.setPalette(readPalette());
    },
  });

  /* waking a still frame */

  function wake(): void {
    if (!stage.still || pump) return; // live: the loop is already drawing every frame
    pumpLast = performance.now();
    pump = requestAnimationFrame(pumpFrame);
  }

  function pumpFrame(now: number): void {
    pump = 0;
    const dt = Math.min(0.05, (now - pumpLast) / 1000);
    pumpLast = now;
    const busy = tick(dt, false);
    stage.redraw();
    if (busy && stage.still) pump = requestAnimationFrame(pumpFrame);
  }

  /* highlight and tooltip */

  const legend = [...root.querySelectorAll<HTMLElement>("[data-node]")];

  let lastBurstId: string | null = null;
  function applyActive(): void {
    const id = hoverId ?? focusId ?? pinId;
    renderer.setActive(id);
    if (id && id !== lastBurstId && !motion.reduced() && !stage.still) sim.burst(id);
    lastBurstId = id;
    for (const b of legend) {
      b.classList.toggle("on", b.dataset.node === id);
      b.setAttribute("aria-pressed", String(b.dataset.node === pinId));
    }
    root.dispatchEvent(new CustomEvent("bus:state", { detail: { active: id, pinned: pinId } }));
    const node = id ? nodes.get(id) : undefined;
    if (tip && node) {
      const name = tip.querySelector("[data-tip-name]");
      const role = tip.querySelector<HTMLElement>("[data-tip-role]");
      const summary = tip.querySelector("[data-tip-summary]");
      if (name) name.textContent = node.label;
      if (role) {
        role.textContent = ROLE_LABEL[node.role];
        role.style.color = `var(--${TONE_TOKEN[node.tone]})`;
      }
      if (summary) summary.textContent = node.summary;
    }
    tip?.toggleAttribute("data-show", Boolean(node));
    if (telName && telFlow) {
      if (node) {
        const nb = neighboursOf(arch, node.id);
        const ins = nb.receivesFrom.length ? nb.receivesFrom.map((n) => n.label).join(", ") : "source";
        const outs = nb.sendsTo.length ? nb.sendsTo.map((n) => n.label).join(", ") : "sink";
        telName.textContent = `${node.label} (${ROLE_LABEL[node.role]})`;
        telFlow.textContent = `${ins} → ${node.label} → ${outs}`;
      } else {
        telName.textContent = "Hover or select a node";
        telFlow.textContent = "OPC UA / Modbus / MQTT → NATS → MCP / REST / gRPC";
      }
    }
    wake();
  }

  function placeTip(): void {
    const id = hoverId ?? focusId ?? pinId;
    const a = id ? renderer.anchorOf(id) : null;
    if (!tip || !a) return;
    const margin = 8;
    const x = Math.max(margin, Math.min(viewport.clientWidth - tip.offsetWidth - margin, a.x + 14));
    const y = Math.max(margin, Math.min(viewport.clientHeight - tip.offsetHeight - margin, a.y - tip.offsetHeight - 8));
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  const ac = new AbortController();
  const listen = <K extends keyof HTMLElementEventMap>(
    el: HTMLElement,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ): void => el.addEventListener(type, fn, { signal: ac.signal });

  // The legend is the keyboard path to everything the pointer can do on the canvas.
  const nodeOf = (target: EventTarget | null): string | null =>
    target instanceof Element ? (target.closest<HTMLElement>("[data-node]")?.dataset.node ?? null) : null;
  for (const b of legend) {
    listen(b, "mouseenter", () => {
      hoverId = nodeOf(b);
      applyActive();
    });
    listen(b, "mouseleave", () => {
      hoverId = null;
      applyActive();
    });
    listen(b, "focus", () => {
      focusId = nodeOf(b);
      applyActive();
    });
    listen(b, "blur", () => {
      focusId = null;
      applyActive();
    });
    listen(b, "click", () => {
      pinId = pinId === nodeOf(b) ? null : nodeOf(b);
      applyActive();
    });
  }

  // External controls (e.g. ArchitectureStage protocol chips) drive hover, pin, and burst over custom events.
  const externalId = (e: Event): string | null => {
    const raw = (e as CustomEvent<{ id?: unknown }>).detail?.id;
    return typeof raw === "string" && nodes.has(raw) ? raw : null;
  };
  root.addEventListener(
    "bus:hover",
    (e) => {
      hoverId = externalId(e);
      applyActive();
    },
    { signal: ac.signal },
  );
  root.addEventListener(
    "bus:pin",
    (e) => {
      const id = externalId(e);
      pinId = id && pinId !== id ? id : null;
      applyActive();
    },
    { signal: ac.signal },
  );
  root.addEventListener(
    "bus:pulse",
    (e) => {
      const id = externalId(e);
      if (!id || motion.reduced() || stage.still) return;
      sim.burst(id);
      wake();
    },
    { signal: ac.signal },
  );

  /* controls */

  function syncControls(): void {
    // Packets and auto-orbit are motion: with a still frame there is nothing for them to do.
    if (rateInput) rateInput.disabled = stage.still;
    if (autoButton) autoButton.disabled = stage.still;
  }

  const showRate = (): void => {
    if (rateOut) rateOut.textContent = `${rate.toFixed(1)}×`;
  };
  const showAuto = (): void => {
    if (!autoButton) return;
    autoButton.setAttribute("aria-pressed", String(auto));
    autoButton.textContent = `Auto-orbit: ${auto ? "on" : "off"}`;
  };
  if (rateInput) {
    rate = Number.parseFloat(rateInput.value) || rate;
    listen(rateInput, "input", () => {
      rate = Number.parseFloat(rateInput.value) || 0;
      showRate();
    });
  }
  showRate();
  showAuto();
  if (autoButton)
    listen(autoButton, "click", () => {
      auto = !auto;
      showAuto();
    });
  if (resetButton) listen(resetButton, "click", () => orbit.reset());
  const PRESETS: Record<string, { yaw: number; pitch: number; dist: number }> = {
    iso: { ...HOME },
    top: { yaw: 0, pitch: 1.28, dist: 34 },
    side: { yaw: 0, pitch: 0.28, dist: 31 },
  };
  for (const btn of presetButtons) {
    listen(btn, "click", () => {
      const view = PRESETS[btn.dataset.busPreset ?? "iso"];
      if (view) orbit.goTo(view);
    });
  }

  /** Camera numbers, written only when they change: cheap enough to call every frame. */
  const shown = { yaw: "", pitch: "", zoom: "" };
  function writeReadout(): void {
    const set = (key: keyof typeof shown, el: HTMLElement | null, text: string): void => {
      if (!el || shown[key] === text) return;
      shown[key] = text;
      el.textContent = text;
    };
    const deg = (rad: number): number => Math.round((rad * 180) / Math.PI);
    set("yaw", readout.yaw, `${deg(wrapAngle(orbit.yaw))}°`);
    set("pitch", readout.pitch, `${deg(cam.pitch)}°`);
    set("zoom", readout.zoom, `${(HOME_DIST / cam.dist).toFixed(2)}×`);
  }

  /* the view switch: 3d | ascii
   * The same architecture twice. The text view is server-rendered (readable with
   * scripting off); this only toggles it and animates its packets. */
  const modeButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-bus-mode]")];
  const asciiPre = root.querySelector<HTMLElement>("[data-ascii-pre]");
  const asciiLayer = root.querySelector<HTMLElement>("[data-ascii-packets]");
  const asciiRuler = root.querySelector<HTMLElement>("[data-ascii-ruler]");
  const asciiFlow: AsciiFlow | null =
    asciiPre && asciiLayer && asciiRuler
      ? mountAsciiFlow({ pre: asciiPre, layer: asciiLayer, ruler: asciiRuler }, buildDiagram())
      : null;

  function setMode(mode: "3d" | "ascii", remember: boolean): void {
    if (mode === "ascii" && !asciiFlow) return;
    root.dataset.mode = mode;
    modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.busMode === mode)));
    asciiFlow?.setActive(mode === "ascii");
    if (remember) storage.set(STORE.busView, mode);
  }
  modeButtons.forEach((b) =>
    b.addEventListener("click", () => setMode(b.dataset.busMode === "ascii" ? "ascii" : "3d", true), {
      signal: ac.signal,
    }),
  );
  setMode(storage.get(STORE.busView) === "ascii" ? "ascii" : "3d", false);

  /* go */

  if (forced && nodes.has(forced)) hoverId = forced;
  applyActive();
  const unsubscribeMotion = motion.subscribe(syncControls);
  stage.start();

  return {
    destroy(): void {
      cancelAnimationFrame(pump);
      pump = 0;
      ac.abort();
      asciiFlow?.destroy();
      unsubscribeMotion();
      orbit.destroy();
      stage.destroy();
    },
  };
}
