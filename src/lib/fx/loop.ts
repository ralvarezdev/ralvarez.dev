/**
 * The animation loop and lifecycle, with no canvas in it.
 *
 * Every animated scene needs the same things, and the four round-two prototypes
 * each wrote them by hand: size to a host element, run only while it is on
 * screen and the tab is visible, cap the frame rate, rebuild on resize and on
 * theme change, and render ONE still frame when motion is reduced or with
 * ?freeze=<seconds>. `createLoop` owns all of that. `createStage` (stage.ts)
 * adds a 2D canvas on top; a DOM scene such as the tmux session uses the loop
 * directly and writes into its own elements.
 *
 * The simulation is a pure function of time. `update(t, dt)` receives absolute
 * time `t` in seconds, and a still frame is produced by replaying fixed steps up
 * to the target, so a frozen screenshot and a live frame at the same `t` are the
 * same image.
 */

import { freezeParam } from "./env";
import { motion } from "./motion";
import { onThemeChange } from "./palette";

export interface LoopInfo {
  /** Host size in CSS pixels. */
  readonly width: number;
  readonly height: number;
  /** True while rendering the single still frame (reduced motion or ?freeze). */
  readonly still: boolean;
}

export interface LoopOptions {
  /** Element whose box is observed for size and visibility. */
  host: HTMLElement;
  /** Frame-rate cap. Default: uncapped (the display's rate). */
  maxFps?: number;
  /** Simulation time (s) of the still frame when motion is reduced. */
  restTime?: number;
  /** (Re)create size-dependent state. Called on start, on resize and on rebuild(). */
  build?(info: LoopInfo): void;
  /** Advance the simulation to absolute time `t`. */
  update?(t: number, dt: number, info: LoopInfo): void;
  /** Paint one frame. */
  render(t: number, info: LoopInfo): void;
  /** The palette changed. Re-read tokens; the loop redraws after. */
  onTheme?(info: LoopInfo): void;
  /** Rebuild once fonts are ready, for scenes that measure or rasterise text. */
  waitForFonts?: boolean;
}

export interface Loop extends LoopInfo {
  readonly time: number;
  readonly fps: number;
  readonly running: boolean;
  /** Begin: build, draw the first frame, and run if allowed. */
  start(): void;
  /** Rebuild size-dependent state and redraw (e.g. after a density slider moves). */
  rebuild(): void;
  /** Redraw the current time without advancing. */
  redraw(): void;
  /** Jump to an absolute time and draw once. */
  seek(t: number): void;
  destroy(): void;
}

const STEP = 1 / 30;
const MAX_REPLAY_STEPS = 1800;

export function createLoop(opts: LoopOptions): Loop {
  const { host } = opts;
  const freeze = freezeParam();
  const minInterval = opts.maxFps ? 1 / opts.maxFps : 0;

  let width = 0;
  let height = 0;
  let t = 0;
  let last = 0;
  let acc = 0;
  let fps = 0;
  let raf = 0;
  let inView = true;
  let wantRun = false;
  let destroyed = false;
  let resizeRaf = 0;

  const info: LoopInfo = {
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get still() {
      return freeze !== null || motion.reduced();
    },
  };

  function measure(): void {
    const r = host.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
  }

  function seek(target: number): void {
    const steps = Math.min(MAX_REPLAY_STEPS, Math.max(0, Math.ceil(target / STEP)));
    t = 0;
    for (let i = 0; i < steps; i++) {
      t += STEP;
      opts.update?.(t, STEP, info);
    }
    t = target;
    opts.render(t, info);
  }

  function frame(now: number): void {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    if (acc >= minInterval) {
      const step = acc;
      acc = 0;
      fps += (1 / Math.max(step, 1e-3) - fps) * 0.05;
      t += step;
      opts.update?.(t, step, info);
      opts.render(t, info);
    }
    raf = requestAnimationFrame(frame);
  }

  /** The single place that decides whether the loop should be running. */
  function sync(): void {
    const run = wantRun && !destroyed && !info.still && inView && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function rebuild(): void {
    if (destroyed) return;
    measure();
    opts.build?.(info);
    if (info.still) seek(freeze ?? opts.restTime ?? 8);
    else opts.render(t, info);
    sync();
  }

  const unsubs: Array<() => void> = [];
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      const r = host.getBoundingClientRect();
      if (Math.abs(r.width - width) > 1 || Math.abs(r.height - height) > 1) rebuild();
    });
  });
  const io = new IntersectionObserver((es) => {
    inView = es[0]?.isIntersecting ?? true;
    sync();
  });
  const onVisibility = (): void => sync();

  return {
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get still() {
      return info.still;
    },
    get time() {
      return t;
    },
    get fps() {
      return fps;
    },
    get running() {
      return raf !== 0;
    },

    start(): void {
      wantRun = true;
      ro.observe(host);
      io.observe(host);
      document.addEventListener("visibilitychange", onVisibility);
      unsubs.push(motion.subscribe(() => rebuild()));
      unsubs.push(
        onThemeChange(() => {
          opts.onTheme?.(info);
          if (!raf) opts.render(t, info);
        }),
      );
      rebuild();
      if (opts.waitForFonts && document.fonts?.ready) void document.fonts.ready.then(rebuild);
    },

    rebuild,
    redraw: () => opts.render(t, info),
    seek,

    destroy(): void {
      destroyed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      unsubs.forEach((u) => u());
    },
  };
}
