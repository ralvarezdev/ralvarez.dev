/**
 * Holographic isometric 3D Smart Warehouse projection for wro-fe-2027.
 * Built strictly on the shared kit camera, orbit, stage, and solid3d CAD
 * renderer (zero Three.js runtime bytes) so it matches BusScene's visual language.
 */
import {
  box,
  createCamera,
  createStage,
  drawLitPrism,
  drawRadialGrid,
  fontMono,
  hex,
  newProjected,
  project,
  readPalette,
  rgba,
  type Stage,
  type Vec3,
} from "../fx";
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
  let mono = `600 10.5px ${fontMono()}`;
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
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(col, 0.22);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = rgba(col, 0.9);
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
    project(cam, [(x0 + x1) / 2, 0.08, (z0 + z1) / 2], proj);
    ctx.fillStyle = pal.fg;
    ctx.textAlign = "center";
    ctx.font = mono;
    ctx.fillText(label, proj.x, proj.y + 3);
  };

  const stage: Stage = createStage({
    canvas,
    host: viewport,
    maxFps: 60,
    restTime: 3.2,
    build(sc) {
      pal = readPalette();
      mono = `600 10.5px ${fontMono()}`;
      cam.cx = sc.width * 0.5;
      cam.cy = sc.height * 0.52;
      cam.focal = Math.min(sc.width / 17, sc.height / 11) * HOME.dist;
    },
    onTheme() {
      pal = readPalette();
      mono = `600 10.5px ${fontMono()}`;
    },
    update(_t, dt) {
      orbit.update(dt, { sway: !stage.still });
      orbit.apply();
    },
    draw(sc, t) {
      const { ctx } = sc;
      orbit.apply();

      drawRadialGrid(ctx, cam, pal, {
        nx: 9,
        nz: 9,
        step: 2,
        x0: -8,
        z0: -8,
        rx: 9.5,
        rz: 9.5,
        alphaBase: 0.04,
        alphaStep: 0.045,
      });

      // Outer floor boundary with soft additive glow.
      const bounds: Vec3[] = [
        [-FLOOR_HALF, 0, -FLOOR_HALF],
        [FLOOR_HALF, 0, -FLOOR_HALF],
        [FLOOR_HALF, 0, FLOOR_HALF],
        [-FLOOR_HALF, 0, FLOOR_HALF],
      ];
      ctx.save();
      ctx.beginPath();
      bounds.forEach((b, i) => {
        project(cam, b, proj);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.closePath();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(pal["accent-3"], 0.16);
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = rgba(pal["accent-3"], 0.72);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      drawBay(ctx, -6.2, 3.6, -4.0, 5.8, pal.success, "START");
      drawBay(ctx, 4.0, 3.6, 6.2, 5.8, pal.accent, "BAY");

      // Planned clearance route.
      ctx.save();
      ctx.beginPath();
      ROUTE.forEach(([x, z], i) => {
        project(cam, [x, 0.06, z], proj);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(pal["accent-3"], 0.76);
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Depth-sorted holographic aisle racks and rover.
      const [rx, rz] = sampleRoute((t * 0.08) % 1);
      type DrawableItem = { depth: number; draw: () => void };
      const drawables: DrawableItem[] = [];

      for (const r of RACKS) {
        project(cam, [(r.x0 + r.x1) / 2, r.h * 0.5, (r.z0 + r.z1) / 2], proj);
        drawables.push({
          depth: proj.depth,
          draw: () => {
            drawLitPrism(ctx, cam, box(r.x0, r.x1, 0, r.h, r.z0, r.z1), {
              color: pal.warn,
              occluderColor: pal["bg-elev"],
              highlightColor: pal.fg,
              occluder: 0.74,
              fill: 0.14,
              edge: 0.85,
            });
            project(cam, [(r.x0 + r.x1) / 2, r.h + 0.34, (r.z0 + r.z1) / 2], proj);
            ctx.fillStyle = pal.warn;
            ctx.textAlign = "center";
            ctx.font = mono;
            ctx.fillText(r.label, proj.x, proj.y);
          },
        });
      }

      project(cam, [rx, 0.4, rz], proj);
      drawables.push({
        depth: proj.depth,
        draw: () => {
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i <= 20; i++) {
            const a = (i / 20) * Math.PI * 2;
            project(cam, [rx + Math.cos(a) * 0.92, 0.04, rz + Math.sin(a) * 0.92], proj);
            if (i === 0) ctx.moveTo(proj.x, proj.y);
            else ctx.lineTo(proj.x, proj.y);
          }
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = rgba(pal["accent-3"], 0.65);
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.restore();

          drawLitPrism(ctx, cam, box(rx - 0.48, rx + 0.48, 0.04, 0.48, rz - 0.48, rz + 0.48), {
            color: pal["accent-3"],
            occluderColor: pal["bg-elev"],
            highlightColor: pal.fg,
            occluder: 0.82,
            fill: 0.22,
            edge: 0.95,
            lit: 0.35,
          });
          drawLitPrism(ctx, cam, hex(rx, rz, 0.28, 0.48, 0.78), {
            color: pal.accent,
            occluderColor: pal["bg-elev"],
            highlightColor: pal.fg,
            occluder: 0.86,
            fill: 0.26,
            edge: 1,
            lit: 0.55,
          });
        },
      });

      drawables.sort((a, b) => b.depth - a.depth);
      for (const item of drawables) item.draw();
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
