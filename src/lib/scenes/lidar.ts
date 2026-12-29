/**
 * Lidar scene: a generated arena swept by a rotating lidar, drawn as a
 * phosphor point cloud with HUD lock-on boxes.
 *
 * This file only wires the pieces together:
 *   lidar-arena.ts   the geometry and the robot's route (pure data)
 *   lidar-sim.ts     ray casting, point buffers, lock-on bookkeeping
 *   lidar-camera.ts  layout, orbit sway and pointer parallax on the kit camera
 *   lidar-render.ts  point cloud, sweep, robot, bloom, boxes
 * and the kit supplies the loop, sizing, pausing, ?freeze and reduced motion.
 *
 * Expected markup inside `root` (see LidarScene.astro):
 *   canvas[data-lidar-canvas]          required
 *   input[data-lidar-speed]            optional range: sweep speed
 *   input[data-lidar-density]          optional range: points per revolution
 *   [data-lidar-speed-out] / [data-lidar-density-out]   optional readouts
 */

import { createStage, readPalette, type Stage } from "../fx";
import { buildArena, PointClass } from "./lidar-arena";
import { createLidarCamera } from "./lidar-camera";
import { createLidarRenderer } from "./lidar-render";
import { createLidarSim, WARM } from "./lidar-sim";
import type { SceneHandle } from "./mount";

export interface LidarOptions {
  /** Initial sweep speed multiplier (the range input, if present, overrides it). */
  speed?: number;
  /** Initial point density multiplier (the range input, if present, overrides it). */
  density?: number;
}

export type LidarScene = SceneHandle;

/** Height reserved for site chrome (header, control bar) when estimating the part of the stage visible on load. */
const CHROME_ALLOWANCE = 200;

export function mountLidar(root: HTMLElement, opts: LidarOptions = {}): LidarScene {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-lidar-canvas]");
  if (!canvas) throw new Error("lidar: root has no canvas[data-lidar-canvas]");

  const embedded = root.hasAttribute("data-lidar-embedded");
  const arena = buildArena();
  const sim = createLidarSim(arena);
  const lc = createLidarCamera();
  const renderer = createLidarRenderer();
  const pointer = { x: 0, y: 0 };
  sim.setSpeed(opts.speed ?? 1);
  sim.setDensity(opts.density ?? 1);

  const stage: Stage = createStage({
    canvas,
    host: root,
    maxFps: 60,
    // The still frame: robot out of the bay, a couple of lanes already seen.
    restTime: 9,
    build(sc) {
      renderer.setPalette(readPalette());
      renderer.resize(sc.canvas);
      lc.layout(
        sc.width,
        embedded ? sc.height : Math.min(sc.height, window.innerHeight - CHROME_ALLOWANCE),
        window.innerHeight,
        embedded,
      );
      // A resize in live mode keeps the sim running; a still frame always replays from the start.
      if (sc.still || sim.t < WARM) sim.reset();
    },
    update(t, dt) {
      lc.followPointer(pointer.x, pointer.y, dt);
      sim.advanceTo(WARM + t);
    },
    onTheme() {
      renderer.setPalette(readPalette());
    },
    draw(sc) {
      lc.orbit(sim.t);
      renderer.draw(sc, sim, lc, arena);
    },
  });

  /** Binds an optional range input and its readout to a setter. Returns its cleanup. */
  function bindRange(input: string, output: string, apply: (v: number) => void): () => void {
    const el = root.querySelector<HTMLInputElement>(`[${input}]`);
    if (!el) return () => {};
    const out = root.querySelector<HTMLElement>(`[${output}]`);
    const sync = (): void => {
      const v = Number.parseFloat(el.value);
      if (!Number.isFinite(v)) return;
      apply(v);
      if (out) out.textContent = `${v.toFixed(1)}×`;
    };
    const onInput = (): void => {
      sync();
      // A still frame has no loop to pick the change up, so replay it.
      if (stage.still) stage.rebuild();
    };
    el.addEventListener("input", onInput);
    sync();
    return () => el.removeEventListener("input", onInput);
  }
  const unbindSpeed = bindRange("data-lidar-speed", "data-lidar-speed-out", (v) => sim.setSpeed(v));
  const unbindDensity = bindRange("data-lidar-density", "data-lidar-density-out", (v) => sim.setDensity(v));

  // Pointer parallax: a small orbit offset toward the pointer, eased in update().
  const onPointerMove = (e: PointerEvent): void => {
    const r = root.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  const onPointerLeave = (): void => {
    pointer.x = 0;
    pointer.y = 0;
  };
  const clearBtn = root.querySelector<HTMLButtonElement>("[data-lidar-clear]");
  let nextRed = true;
  const syncClear = (): void => {
    if (clearBtn) clearBtn.hidden = arena.obstacleCount() === 0;
  };
  const onCanvasClick = (e: MouseEvent): void => {
    if (stage.still || (e.target as Element | null)?.closest("a, button, input, label")) return;
    const r = canvas.getBoundingClientRect();
    const sx = e.clientX - r.left;
    const sy = e.clientY - r.top;
    // Approximate inverse projection onto the floor plane y = 0 via coarse grid search.
    let bestX = 0;
    let bestZ = 0;
    let bestD2 = Number.POSITIVE_INFINITY;
    for (let x = -10.5; x <= 10.5; x += 0.75) {
      for (let z = -10.5; z <= 10.5; z += 0.75) {
        const p = lc.at(x, 0, z);
        if (!p.visible) continue;
        const d2 = (p.x - sx) ** 2 + (p.y - sy) ** 2;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestX = x;
          bestZ = z;
        }
      }
    }
    if (bestD2 > 48 * 48) return;
    if (arena.addObstacle(bestX, bestZ, nextRed ? PointClass.Red : PointClass.Green)) {
      nextRed = !nextRed;
      syncClear();
    }
  };
  const onClear = (): void => {
    arena.clearObstacles();
    syncClear();
    sim.reset();
    if (stage.still) stage.redraw();
  };
  canvas.style.cursor = "crosshair";
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("click", onCanvasClick);
  clearBtn?.addEventListener("click", onClear);
  syncClear();

  stage.start();

  return {
    destroy() {
      stage.destroy();
      unbindSpeed();
      unbindDensity();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("click", onCanvasClick);
      clearBtn?.removeEventListener("click", onClear);
    },
  };
}
