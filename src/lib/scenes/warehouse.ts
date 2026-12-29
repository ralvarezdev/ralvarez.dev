/**
 * Lightweight isometric 3D Smart Warehouse projection for wro-fe-2027.
 * Built strictly on the kit camera/orbit/stage (zero Three.js runtime bytes):
 * renders a floor grid, extruded hazard aisle racks, start/delivery bays, and
 * an illustrative autonomous rover following a clearance route.
 */
import { createCamera, createStage, newProjected, project, readPalette, rgba, type Stage, type Vec3 } from "../fx";
import { createOrbit } from "../fx/orbit";
import type { SceneHandle } from "./mount";

interface Rack {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  h: number;
  label: string;
}

const FLOOR_HALF = 7;
const RACKS: readonly Rack[] = [
  { x0: -4.2, z0: -3.2, x1: -1.4, z1: -1.8, h: 1.4, label: "AISLE A" },
  { x0: 1.4, z0: -3.2, x1: 4.2, z1: -1.8, h: 1.4, label: "AISLE B" },
  { x0: -2.0, z0: 1.2, x1: 2.0, z1: 2.6, h: 1.2, label: "ZONE C" },
];

const ROUTE: ReadonlyArray<readonly [number, number]> = [
  [-5.2, 4.6],
  [-5.2, 0.0],
  [-3.2, -0.4],
  [0.0, -0.4],
  [0.0, -4.5],
  [4.8, -4.5],
  [5.2, -0.4],
  [5.2, 4.6],
];

const HOME = { yaw: -0.58, pitch: 0.68, dist: 24 } as const;

function sampleRoute(u: number): [number, number, number] {
  const segs = ROUTE.length - 1;
  const scaled = (((u % 1) + 1) % 1) * segs;
  const idx = Math.min(segs - 1, Math.floor(scaled));
  const f = scaled - idx;
  const a = ROUTE[idx]!;
  const b = ROUTE[idx + 1]!;
  const x = a[0] + (b[0] - a[0]) * f;
  const z = a[1] + (b[1] - a[1]) * f;
  const hd = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [x, z, hd];
}

export function mountWarehouse(root: HTMLElement): SceneHandle {
  const viewport = root.querySelector<HTMLElement>("[data-wh-viewport]");
  const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-wh-canvas]");
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-wh-reset]");
  if (!viewport || !canvas) throw new Error("warehouse: missing viewport or canvas");

  let pal = readPalette();
  const cam = createCamera({ ...HOME, target: [0, 0.4, 0] });
  const proj = newProjected();
  const coarse = matchMedia("(pointer: coarse)").matches;

  const orbit = createOrbit(viewport, cam, {
    home: HOME,
    limits: { minPitch: 0.25, maxPitch: 1.32, minDist: 14, maxDist: 38 },
    sway: { amplitude: 0.22, rate: 0.14, idleAfter: 2.5, ease: 2 },
    wheel: "focused",
    touchAction: coarse ? "pan-y" : "none",
    onChange: () => {
      if (stage.still) stage.redraw();
    },
  });

  const drawBox = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    stroke: string,
    fill: string,
    alpha: number,
  ): void => {
    const corners: Vec3[] = [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
    ];
    const p = corners.map((c) => {
      project(cam, c, proj);
      return [proj.x, proj.y] as const;
    });
    const faces = [
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ];
    ctx.fillStyle = rgba(fill, alpha);
    ctx.strokeStyle = rgba(stroke, 0.9);
    ctx.lineWidth = 1.25;
    for (const f of faces) {
      ctx.beginPath();
      f.forEach((vi, i) => {
        if (i === 0) ctx.moveTo(p[vi]![0], p[vi]![1]);
        else ctx.lineTo(p[vi]![0], p[vi]![1]);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };

  const drawBay = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    col: string,
    label: string,
  ): void => {
    const pts: Vec3[] = [
      [x0, 0.02, z0],
      [x1, 0.02, z0],
      [x1, 0.02, z1],
      [x0, 0.02, z1],
    ];
    ctx.beginPath();
    pts.forEach((pt, i) => {
      project(cam, pt, proj);
      if (i === 0) ctx.moveTo(proj.x, proj.y);
      else ctx.lineTo(proj.x, proj.y);
    });
    ctx.closePath();
    ctx.fillStyle = rgba(col, 0.16);
    ctx.fill();
    ctx.strokeStyle = rgba(col, 0.85);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    project(cam, [(x0 + x1) / 2, 0.05, (z0 + z1) / 2], proj);
    ctx.fillStyle = pal.fg;
    ctx.textAlign = "center";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.fillText(label, proj.x, proj.y + 3);
  };

  const stage: Stage = createStage({
    canvas,
    host: viewport,
    maxFps: 60,
    restTime: 3.2,
    build(sc) {
      pal = readPalette();
      cam.cx = sc.width * 0.5;
      cam.cy = sc.height * 0.52;
      cam.focal = Math.min(sc.width / 17, sc.height / 11) * HOME.dist;
    },
    onTheme() {
      pal = readPalette();
    },
    update(_t, dt) {
      orbit.update(dt, { sway: !stage.still });
      orbit.apply();
    },
    draw(sc, t) {
      const { ctx } = sc;
      orbit.apply();

      // Floor grid.
      ctx.strokeStyle = rgba(pal.border, 0.9);
      ctx.lineWidth = 1;
      for (let g = -FLOOR_HALF; g <= FLOOR_HALF; g += 2) {
        ctx.beginPath();
        project(cam, [g, 0, -FLOOR_HALF], proj);
        ctx.moveTo(proj.x, proj.y);
        project(cam, [g, 0, FLOOR_HALF], proj);
        ctx.lineTo(proj.x, proj.y);
        ctx.stroke();

        ctx.beginPath();
        project(cam, [-FLOOR_HALF, 0, g], proj);
        ctx.moveTo(proj.x, proj.y);
        project(cam, [FLOOR_HALF, 0, g], proj);
        ctx.lineTo(proj.x, proj.y);
        ctx.stroke();
      }

      // Outer floor boundary.
      ctx.beginPath();
      const bounds: Vec3[] = [
        [-FLOOR_HALF, 0, -FLOOR_HALF],
        [FLOOR_HALF, 0, -FLOOR_HALF],
        [FLOOR_HALF, 0, FLOOR_HALF],
        [-FLOOR_HALF, 0, FLOOR_HALF],
      ];
      bounds.forEach((b, i) => {
        project(cam, b, proj);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.closePath();
      ctx.strokeStyle = rgba(pal["accent-3"], 0.65);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawBay(ctx, -6.2, 3.6, -4.0, 5.8, pal.success, "START");
      drawBay(ctx, 4.0, 3.6, 6.2, 5.8, pal.accent, "BAY");

      // Planned clearance route.
      ctx.beginPath();
      ROUTE.forEach(([x, z], i) => {
        project(cam, [x, 0.08, z], proj);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.strokeStyle = rgba(pal["accent-3"], 0.72);
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      // Hazard aisle racks sorted back to front loosely by yaw.
      const order = [...RACKS].sort((a, b) => {
        const az = (a.z0 + a.z1) / 2;
        const bz = (b.z0 + b.z1) / 2;
        return Math.cos(cam.yaw) >= 0 ? az - bz : bz - az;
      });
      for (const r of order) {
        drawBox(ctx, r.x0, 0, r.z0, r.x1, r.h, r.z1, pal.warn, pal["bg-elev2"], 0.52);
        project(cam, [(r.x0 + r.x1) / 2, r.h + 0.35, (r.z0 + r.z1) / 2], proj);
        ctx.fillStyle = pal.warn;
        ctx.textAlign = "center";
        ctx.font = "600 10px ui-monospace, monospace";
        ctx.fillText(r.label, proj.x, proj.y);
      }

      // Rover moving along route with illustrative clearance halo.
      const [rx, rz] = sampleRoute((t * 0.08) % 1);
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        project(cam, [rx + Math.cos(a) * 0.9, 0.04, rz + Math.sin(a) * 0.9], proj);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = rgba(pal["accent-3"], 0.65);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawBox(ctx, rx - 0.45, 0.05, rz - 0.45, rx + 0.45, 0.72, rz + 0.45, pal.accent, pal["accent-3"], 0.72);
    },
  });

  const onReset = (): void => {
    orbit.reset();
    if (stage.still) stage.redraw();
  };
  resetBtn?.addEventListener("click", onReset);
  stage.start();

  return {
    destroy() {
      resetBtn?.removeEventListener("click", onReset);
      orbit.destroy();
      stage.destroy();
    },
  };
}
