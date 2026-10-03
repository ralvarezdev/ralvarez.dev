/**
 * Hand-written perspective camera for the 3D scenes.
 *
 * World space is right-handed with +y up. The camera orbits `target` at
 * `dist`, rotated by `yaw` (about y) then `pitch` (about x), and looks toward
 * it. `focal` is in pixels: an object one `dist` away appears at 1 world unit =
 * `focal / dist` px, so changing `dist` dollies and changing `focal` zooms.
 *
 * No matrices and no allocation in the hot path: `project` writes into an
 * `out` object the caller reuses. A scene with thousands of points projects
 * them every frame, and a fresh object per point shows up in the GC.
 */

import type { Vec3 } from './math';

export interface Camera {
  yaw: number;
  pitch: number;
  dist: number;
  focal: number;
  /** Screen-space origin (CSS px), usually the stage centre. */
  cx: number;
  cy: number;
  target: Vec3;
}

export interface Projected {
  x: number;
  y: number;
  /** Distance in front of the camera. <= 0 means behind it. */
  depth: number;
  /** Pixels per world unit at this point; use it to size sprites and strokes. */
  scale: number;
  visible: boolean;
}

export const newProjected = (): Projected => ({ x: 0, y: 0, depth: 0, scale: 0, visible: false });

export function createCamera(init: Partial<Camera> = {}): Camera {
  return {
    yaw: 0,
    pitch: 0.5,
    dist: 10,
    focal: 800,
    cx: 0,
    cy: 0,
    target: [0, 0, 0],
    ...init,
  };
}

/** Near plane, in world units. Points closer than this are not drawn. */
const NEAR = 0.05;

export function project(cam: Camera, p: Vec3, out: Projected = newProjected()): Projected {
  const x = p[0] - cam.target[0];
  const y = p[1] - cam.target[1];
  const z = p[2] - cam.target[2];

  const sy = Math.sin(cam.yaw);
  const cy = Math.cos(cam.yaw);
  const sp = Math.sin(cam.pitch);
  const cp = Math.cos(cam.pitch);

  // yaw about y, then pitch about x
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;

  const depth = cam.dist - z2;
  out.depth = depth;
  out.visible = depth > NEAR;
  if (!out.visible) {
    out.x = cam.cx;
    out.y = cam.cy;
    out.scale = 0;
    return out;
  }
  const scale = cam.focal / depth;
  out.scale = scale;
  out.x = cam.cx + x1 * scale;
  out.y = cam.cy - y2 * scale;
  return out;
}
