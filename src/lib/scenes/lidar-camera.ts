/**
 * The lidar scene's camera: where the arena sits in the frame, and how the
 * camera sways and follows the pointer.
 *
 * Built on the kit's createCamera/project. Layout differs by width: on a wide
 * stage the arena sits right of the text column; on a narrow one it sits above
 * the copy.
 */

import { type Camera, createCamera, damp, newProjected, type Projected, project, type Vec3 } from "../fx";

/** Camera distance from the target, in arena units. */
export const CAMERA_DIST = 40;
/** The camera looks slightly above the floor so the walls are centred. */
const TARGET_Y = 0.5;
/** Below this stage width the layout is the stacked mobile one. */
const COMPACT_WIDTH = 760;

export interface LidarCamera {
  readonly cam: Camera;
  /** True in the stacked (narrow) layout. */
  readonly compact: boolean;
  /**
   * Fit the camera to a stage of this size (CSS px). `viewHeight` is the part of
   * it that is on screen at load; `viewport` is the window height. `centered`
   * is for a scene with no text beside it: the arena sits in the middle.
   */
  layout(width: number, viewHeight: number, viewport: number, centered?: boolean): void;
  /** Ease the pointer offset (-1..1 on each axis) toward its target. */
  followPointer(tx: number, ty: number, dt: number): void;
  /** Sway the orbit for sim time `t`, plus the pointer parallax. */
  orbit(t: number): void;
  /**
   * Project a simulation point. The simulation's +z points away from the
   * default kit camera, so z is mirrored here, in the one place that knows.
   * Returns a shared object: read it before the next call.
   */
  at(x: number, y: number, z: number): Projected;
}

export function createLidarCamera(): LidarCamera {
  const cam = createCamera({ dist: CAMERA_DIST, target: [0, TARGET_Y, 0] });
  const scratch: [number, number, number] = [0, 0, 0];
  const out = newProjected();
  const pointer = { x: 0, y: 0 };
  let compact = false;

  return {
    cam,
    get compact() {
      return compact;
    },

    layout(width, viewHeight, viewport, centered = false) {
      compact = !centered && width < COMPACT_WIDTH;
      if (centered) {
        cam.cx = width * 0.5;
        cam.cy = viewHeight * 0.4;
        cam.focal = Math.min(viewHeight * 1.5, width * 1.0);
      } else if (compact) {
        cam.cx = width * 0.5;
        // The copy starts min(46svh, 380px) down (see LidarScene.astro); the arena fills the space above it.
        cam.cy = Math.min(viewport * 0.46, 380) * 0.46;
        cam.focal = width * 1.2;
      } else {
        // The key, caption and controls sit bottom-right (LidarScene.astro .rail), so
        // the arena is held a little up and left of centre-right to stay clear of them.
        cam.cx = width * 0.64;
        cam.cy = viewHeight * 0.3;
        cam.focal = Math.min(viewHeight * 0.92, width * 0.72);
      }
    },

    followPointer(tx, ty, dt) {
      pointer.x = damp(pointer.x, tx, 3.6, dt);
      pointer.y = damp(pointer.y, ty, 3.6, dt);
    },

    orbit(t) {
      // A gentle sway rather than a full revolution keeps the text column's
      // backdrop stable while the parallax still reads as 3D.
      // Negated: the kit's yaw moves the camera to -x, and the sway was tuned the other way round.
      cam.yaw = -(0.12 + 0.45 * Math.sin(t * 0.08) + pointer.x * 0.16);
      cam.pitch = 0.52 + 0.05 * Math.sin(t * 0.06 + 1) - pointer.y * 0.06;
    },

    at(x, y, z) {
      scratch[0] = x;
      scratch[1] = y;
      scratch[2] = -z;
      return project(cam, scratch as Vec3, out);
    },
  };
}
