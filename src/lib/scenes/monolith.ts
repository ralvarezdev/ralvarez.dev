/**
 * Lightweight 2.5D/3D extruded Monolith RA brand mark rendered on Canvas 2D.
 * Reuses the shared kit camera, radial floor grid, and SOLID_LIGHT shading so
 * it fits seamlessly with BusScene and WarehouseScene while keeping front faces
 * crisp and legible.
 */
import {
  clamp,
  createCamera,
  createStage,
  damp,
  drawRadialGrid,
  newProjected,
  project,
  readPalette,
  rgba,
  SOLID_LIGHT,
  type Stage,
  type Vec3,
} from "../fx";
import type { SceneHandle } from "./mount";

type Pt2 = readonly [number, number];

const R_POLY: readonly Pt2[] = [
  [8, 8],
  [42, 8],
  [32, 18],
  [18, 18],
  [18, 56],
  [8, 56],
];

const A_POLY: readonly Pt2[] = [
  [49, 8],
  [56, 8],
  [56, 56],
  [46, 56],
  [46, 25],
  [26, 45],
  [26, 31],
];

const BLOCK_POLY: readonly Pt2[] = [
  [26, 48],
  [38, 48],
  [38, 56],
  [26, 56],
];

const SHAPES: ReadonlyArray<{ poly: readonly Pt2[]; accent3: boolean; depth: number }> = [
  { poly: R_POLY, accent3: false, depth: 0.44 },
  { poly: A_POLY, accent3: false, depth: 0.44 },
  { poly: BLOCK_POLY, accent3: true, depth: 0.58 },
];

const SCALE = 1 / 14;
const CENTER = 32;
const toWorld = ([x, y]: Pt2, z: number): Vec3 => [(x - CENTER) * SCALE, (CENTER - y) * SCALE, z];

export function mountMonolith(root: HTMLElement): SceneHandle {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-monolith-canvas]");
  if (!canvas) throw new Error("monolith: missing canvas[data-monolith-canvas]");

  let pal = readPalette();
  let targetYaw = -0.32;
  let targetPitch = 0.2;
  let yaw = targetYaw;
  let pitch = targetPitch;
  let pulseAt = -10;
  let lastT = 0;

  const cam = createCamera({ yaw, pitch, dist: 9, focal: 520, target: [0, 0, 0] });
  const proj = newProjected();

  const tracePoly = (ctx: CanvasRenderingContext2D, pts: readonly Pt2[], z: number): void => {
    pts.forEach((p, idx) => {
      project(cam, toWorld(p, z), proj);
      if (idx === 0) ctx.moveTo(proj.x, proj.y);
      else ctx.lineTo(proj.x, proj.y);
    });
    ctx.closePath();
  };

  const drawShape = (ctx: CanvasRenderingContext2D, poly: readonly Pt2[], depth: number, color: string): void => {
    const zBack = -depth * 0.5;
    const zFront = depth * 0.5;

    ctx.save();
    // Back face occluder + faint rim.
    ctx.beginPath();
    tracePoly(ctx, poly, zBack);
    ctx.fillStyle = rgba(pal["bg-elev"], 0.7);
    ctx.fill();
    ctx.strokeStyle = rgba(color, 0.24);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Directional-lit holographic side bevels using SOLID_LIGHT.
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      const dx = b[0] - a[0];
      const dy = -(b[1] - a[1]);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const shade = 0.5 + 0.65 * Math.max(0, nx * SOLID_LIGHT[0] + ny * SOLID_LIGHT[1]);

      ctx.beginPath();
      project(cam, toWorld(a, zBack), proj);
      ctx.moveTo(proj.x, proj.y);
      project(cam, toWorld(b, zBack), proj);
      ctx.lineTo(proj.x, proj.y);
      project(cam, toWorld(b, zFront), proj);
      ctx.lineTo(proj.x, proj.y);
      project(cam, toWorld(a, zFront), proj);
      ctx.lineTo(proj.x, proj.y);
      ctx.closePath();

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(pal["bg-elev"], 0.68);
      ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = rgba(color, clamp(0.18 * shade, 0.08, 0.4));
      ctx.fill();
      ctx.strokeStyle = rgba(color, 0.48);
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    // Crisp high-contrast front face with additive edge glow.
    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
    tracePoly(ctx, poly, zFront);
    ctx.fillStyle = rgba(color, 0.96);
    ctx.fill();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(color, 0.22);
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = rgba(color, 1);
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.restore();
  };

  const stage: Stage = createStage({
    canvas,
    host: root,
    maxDpr: 2,
    maxFps: 30,
    restTime: 0,
    build(sc) {
      pal = readPalette();
      cam.cx = sc.width * 0.5;
      cam.cy = sc.height * 0.5;
      cam.focal = Math.min(sc.width, sc.height) * 1.48;
    },
    onTheme() {
      pal = readPalette();
    },
    update(t, dt) {
      lastT = t;
      const idleYaw = stage.still ? -0.32 : targetYaw + Math.sin(t * 0.7) * 0.08;
      const idlePitch = stage.still ? 0.2 : targetPitch + Math.cos(t * 0.55) * 0.05;
      yaw = damp(yaw, idleYaw, 6, dt);
      pitch = damp(pitch, idlePitch, 6, dt);
    },
    draw(sc, t) {
      const { ctx, width: w, height: h } = sc;
      cam.yaw = stage.still ? -0.32 : yaw;
      cam.pitch = stage.still ? 0.2 : pitch;

      // Compact radial-faded ground plane matching BusScene/WarehouseScene.
      drawRadialGrid(ctx, cam, pal, {
        nx: 7,
        nz: 7,
        step: 0.9,
        x0: -2.7,
        z0: -2.7,
        y: -2.2,
        rx: 2.8,
        rz: 2.8,
        alphaBase: 0.04,
        alphaStep: 0.045,
      });

      // Click pulse ring in Instrument Cyan (--accent-3).
      const age = t - pulseAt;
      if (!stage.still && age >= 0 && age < 0.9) {
        const u = age / 0.9;
        const r = Math.min(w, h) * (0.14 + u * 0.34);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(pal["accent-3"], (1 - u) * 0.7);
        ctx.lineWidth = 2 - u;
        ctx.stroke();
      }

      for (const s of SHAPES) {
        const primary = s.accent3 ? pal["accent-3"] : pal.accent;
        drawShape(ctx, s.poly, s.depth, primary);
      }
    },
  });

  const onMove = (e: PointerEvent): void => {
    const r = root.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    const ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    targetYaw = -0.32 + nx * 0.38;
    targetPitch = 0.2 - ny * 0.24;
  };
  const onLeave = (): void => {
    targetYaw = -0.32;
    targetPitch = 0.2;
  };
  const onDown = (): void => {
    if (!stage.still) pulseAt = lastT;
  };

  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  stage.start();

  return {
    destroy() {
      stage.destroy();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    },
  };
}
