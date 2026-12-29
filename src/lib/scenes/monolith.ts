/**
 * Lightweight 2.5D/3D extruded Monolith RA brand mark rendered on Canvas 2D.
 * Reuses the kit camera/projector (no Three.js) and exact 64x64 BrandMark
 * polygon coordinates. Gently tilts toward fine pointers, pulses a cyan ring
 * on click, and renders one crisp static angle under reduced motion / ?freeze.
 */
import {
  createCamera,
  createStage,
  damp,
  newProjected,
  project,
  readPalette,
  rgba,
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
  { poly: R_POLY, accent3: false, depth: 0.42 },
  { poly: A_POLY, accent3: false, depth: 0.42 },
  { poly: BLOCK_POLY, accent3: true, depth: 0.56 },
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

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    poly: readonly Pt2[],
    depth: number,
    color: string,
    sideColor: string,
    wireColor: string,
  ): void => {
    const zBack = -depth * 0.5;
    const zFront = depth * 0.5;
    ctx.beginPath();
    tracePoly(ctx, poly, zBack);
    ctx.fillStyle = rgba(sideColor, 0.36);
    ctx.fill();
    ctx.strokeStyle = rgba(wireColor, 0.38);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Side extrusion faces between back and front vertices.
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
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
      ctx.fillStyle = rgba(sideColor, 0.24);
      ctx.fill();
      ctx.strokeStyle = rgba(wireColor, 0.28);
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    ctx.beginPath();
    tracePoly(ctx, poly, zFront);
    ctx.fillStyle = rgba(color, 0.94);
    ctx.fill();
    ctx.strokeStyle = rgba(color, 1);
    ctx.lineWidth = 1.1;
    ctx.stroke();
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

      // Subtle architectural dot grid behind the mark.
      ctx.fillStyle = rgba(pal.border, 0.9);
      const step = 18;
      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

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
        const side = s.accent3 ? pal["accent-3"] : pal["accent-2"];
        drawShape(ctx, s.poly, s.depth, primary, side, primary);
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
