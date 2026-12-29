/**
 * Canvas stage: a 2D canvas on top of the loop (loop.ts).
 *
 * A scene supplies `build`, `update` and `draw`; the stage adds what is specific
 * to canvas: sizing the backing store to the host with the device pixel ratio
 * capped, resetting the transform and clearing before every draw, and handing
 * the scene a context whose units are CSS pixels.
 *
 * For a scene with no canvas (DOM or SVG), use `createLoop` directly.
 */

import { createLoop, type Loop } from "./loop";

export interface StageContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly canvas: HTMLCanvasElement;
  /** Host size in CSS pixels. */
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  /** True while rendering the single still frame (reduced motion or ?freeze). */
  readonly still: boolean;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Element whose box sizes the canvas. Defaults to the canvas's parent. */
  host?: HTMLElement;
  /** Device pixel ratio cap. Above 2 costs fill-rate and shows nothing. */
  maxDpr?: number;
  maxFps?: number;
  restTime?: number;
  waitForFonts?: boolean;
  build?(s: StageContext): void;
  update?(t: number, dt: number, s: StageContext): void;
  /** Paint one frame. The stage has already reset the transform and cleared. */
  draw(s: StageContext, t: number): void;
  onTheme?(s: StageContext): void;
}

export type Stage = Loop;

export function createStage(opts: StageOptions): Stage {
  const { canvas } = opts;
  const host = opts.host ?? canvas.parentElement ?? canvas;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("fx/stage: 2D canvas is unavailable");
  const maxDpr = opts.maxDpr ?? 2;

  let dpr = 1;
  let loop: Loop;

  const sc: StageContext = {
    ctx: g,
    canvas,
    get width() {
      return loop.width;
    },
    get height() {
      return loop.height;
    },
    get dpr() {
      return dpr;
    },
    get still() {
      return loop.still;
    },
  };

  loop = createLoop({
    host,
    ...(opts.maxFps !== undefined ? { maxFps: opts.maxFps } : {}),
    ...(opts.restTime !== undefined ? { restTime: opts.restTime } : {}),
    ...(opts.waitForFonts !== undefined ? { waitForFonts: opts.waitForFonts } : {}),
    build(info) {
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(info.width * dpr);
      canvas.height = Math.round(info.height * dpr);
      opts.build?.(sc);
    },
    update: (t, dt) => opts.update?.(t, dt, sc),
    render(t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      opts.draw(sc, t);
    },
    onTheme: () => opts.onTheme?.(sc),
  });
  return loop;
}
