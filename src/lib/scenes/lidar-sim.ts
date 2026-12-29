/**
 * The lidar simulation: a ray caster, the point buffers it fills, and the
 * lock-on bookkeeping.
 *
 * Each azimuth step fires one horizontal ray from the robot's sensor at the
 * arena's wall segments, then fans it into elevation layers: beams that look
 * down hit the floor (concentric rings), beams near horizontal hit the wall
 * (vertical structure), and beams that clear the wall top hit nothing. Hits go
 * into ring buffers; their age, not the sim, drives brightness. A sparse
 * sample of wall hits is also kept in a second, slower buffer, the "map
 * memory", which is what makes the arena assemble as the robot laps it.
 *
 * The sim is a pure function of its parameters and time: a seeded generator
 * (reset on `reset()`) and fixed internal steps, so a given `?freeze` always
 * yields the same frame.
 */

import { mulberry32 } from "../fx";
import { type Arena, PointClass, type PointClassId, type RobotPose, SENSOR_H } from "./lidar-arena";

/** Seconds of scan history pre-simulated so that t = 0 is not an empty room. */
export const WARM = 9;
/** Internal simulation step (s). */
const STEP = 1 / 60;
/** Seconds per revolution at sweep speed 1. */
const REV_T = 1.6;
/** Points per revolution at density 1. */
const POINTS_PER_REV = 420;
/** How many revolutions a live point survives before fading out. */
const LIFE_REVS = 2.8;
/** Revolutions a memory point survives. */
const MEMORY_LIFE_REVS = 18;
/** Fraction of wall hits also written to the memory buffer. */
const MEMORY_KEEP = 0.3;
/** Ring-buffer capacities. */
export const LIVE_CAP = 30000;
export const MEMORY_CAP = 12000;
/** Elevation layers (deg): dense near horizontal for wall detail, sparse below for floor rings. */
const ELEVATION_DEG = [-18, -13, -9.5, -7, -5, -3.6, -2.5, -1.6, -0.8, 0, 0.9, 2, 3.5, 5.5, 8, 11];
const ELEVATION_TAN = ELEVATION_DEG.map((e) => Math.tan((e * Math.PI) / 180));
/** Rays remembered for the translucent floor wedge trailing the beam. */
export const FAN_SIZE = 40;
/** Rays farther than this are not drawn in the fan. */
const FAN_MAX_RANGE = 26;
/** A target is re-acquired (its lock-on animation restarts) after this many revolutions unseen. */
const REACQUIRE_REVS = 1.7;

/** Structure-of-arrays ring buffer of points. Typed arrays: no per-point objects. */
export interface PointBuffer {
  readonly cap: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  /** Sim time the point was born. -1e9 marks an empty slot. */
  readonly born: Float32Array;
  readonly cls: Uint8Array;
  next: number;
}

function createBuffer(cap: number): PointBuffer {
  return {
    cap,
    x: new Float32Array(cap),
    y: new Float32Array(cap),
    z: new Float32Array(cap),
    born: new Float32Array(cap).fill(-1e9),
    cls: new Uint8Array(cap),
    next: 0,
  };
}

function clearBuffer(b: PointBuffer): void {
  b.born.fill(-1e9);
  b.next = 0;
}

function pushPoint(b: PointBuffer, x: number, y: number, z: number, t: number, cls: PointClassId): void {
  const i = b.next;
  b.x[i] = x;
  b.y[i] = y;
  b.z[i] = z;
  b.born[i] = t;
  b.cls[i] = cls;
  b.next = (i + 1) % b.cap;
}

/** When the sweep last saw each target, and when its current lock-on began. */
export interface TargetState {
  lastHit: number;
  lockT: number;
}

export interface Fan {
  readonly angle: Float32Array;
  readonly dist: Float32Array;
  /** Total rays written; the newest is at `(count - 1) % FAN_SIZE`. */
  count: number;
}

export interface LidarSim {
  /** Sim time (s), including the warm-up. */
  readonly t: number;
  /** Current beam azimuth (rad). */
  readonly azimuth: number;
  readonly robot: RobotPose;
  readonly live: PointBuffer;
  readonly memory: PointBuffer;
  readonly fan: Fan;
  readonly targets: readonly TargetState[];
  /** Seconds per revolution at the current sweep speed. */
  revolution(): number;
  /** Lifetime of a live point at the current sweep speed. */
  liveLife(): number;
  /** Lifetime of a memory point at the current sweep speed. */
  memoryLife(): number;
  /** How long a lock-on box holds after the last hit. */
  lockHold(): number;
  setSpeed(v: number): void;
  setDensity(v: number): void;
  /** Back to t = 0, empty buffers, and pre-run the warm-up. */
  reset(): void;
  /** Advance to sim time `T` (absolute, warm-up included). Seeks back by resetting. */
  advanceTo(T: number): void;
}

export function createLidarSim(arena: Arena): LidarSim {
  const { segments, targets: arenaTargets } = arena;
  const live = createBuffer(LIVE_CAP);
  const memory = createBuffer(MEMORY_CAP);
  const fan: Fan = { angle: new Float32Array(FAN_SIZE), dist: new Float32Array(FAN_SIZE), count: 0 };
  const targets: TargetState[] = arenaTargets.map(() => ({ lastHit: -1e9, lockT: -1e9 }));
  const syncTargets = (): void => {
    while (targets.length < arenaTargets.length) targets.push({ lastHit: -1e9, lockT: -1e9 });
    if (targets.length > arenaTargets.length) targets.length = arenaTargets.length;
  };

  let rand = mulberry32(1);
  let t = 0;
  let az = 0;
  let acc = 0;
  let robot = arena.robotPose(-WARM);
  let speed = 1;
  let density = 1;

  const revolution = (): number => REV_T / speed;
  const perRev = (): number => Math.round(POINTS_PER_REV * density);

  /** Cast one azimuth step from the robot's sensor. */
  function cast(): void {
    const dAz = (2 * Math.PI) / perRev();
    az += dAz;
    const a = az + (rand() - 0.5) * dAz * 0.8;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const { x: ox, z: oz } = robot;

    // Nearest wall segment along the ray.
    let hitT = 1e9;
    let hit = null as (typeof segments)[number] | null;
    for (const s of segments) {
      const ex = s.bx - s.ax;
      const ez = s.bz - s.az;
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const qx = s.ax - ox;
      const qz = s.az - oz;
      const tt = (qx * ez - qz * ex) / den;
      const u = (qx * dz - qz * dx) / den;
      if (tt > 0.05 && u >= 0 && u <= 1 && tt < hitT) {
        hitT = tt;
        hit = s;
      }
    }
    if (!hit) return;

    fan.angle[fan.count % FAN_SIZE] = a;
    fan.dist[fan.count % FAN_SIZE] = Math.min(hitT, FAN_MAX_RANGE);
    fan.count++;

    // Lock-on bookkeeping: first sight, or re-acquiring after a gap, restarts the animation.
    if (hit.target >= 0) {
      syncTargets();
      const state = targets[hit.target];
      if (state) {
        if (t - state.lastHit > REACQUIRE_REVS * revolution()) state.lockT = t;
        state.lastHit = t;
      }
    }

    for (let k = 0; k < ELEVATION_TAN.length; k++) {
      const baseTan = ELEVATION_TAN[k];
      if (baseTan === undefined) continue;
      const tn = baseTan * (1 + (rand() - 0.5) * 0.4);
      if (tn < 0) {
        // Looking down: may reach the floor before the wall.
        const r = SENSOR_H / -tn;
        if (r < hitT) {
          pushPoint(live, ox + dx * r, 0, oz + dz * r, t, PointClass.Floor);
          continue;
        }
      }
      const h = SENSOR_H + hitT * tn;
      if (h > hit.h) continue; // beam passes over the wall
      // Per-point jitter along the wall: without it every layer of one ray lands
      // in the same column and the walls read as a barcode.
      const j = (rand() - 0.5) * dAz * 1.6 * hitT;
      const hx = ox + dx * hitT - dz * j;
      const hz = oz + dz * hitT + dx * j;
      pushPoint(live, hx, h, hz, t, hit.cls);
      if (rand() < MEMORY_KEEP) pushPoint(memory, hx, h, hz, t, hit.cls);
    }
  }

  function step(): void {
    t += STEP;
    robot = arena.robotPose(t - WARM);
    acc += (perRev() / revolution()) * STEP;
    while (acc >= 1) {
      acc -= 1;
      cast();
    }
  }

  const sim: LidarSim = {
    get t() {
      return t;
    },
    get azimuth() {
      return az;
    },
    get robot() {
      return robot;
    },
    live,
    memory,
    fan,
    targets,
    revolution,
    liveLife: () => LIFE_REVS * revolution(),
    memoryLife: () => MEMORY_LIFE_REVS * revolution(),
    lockHold: () => REACQUIRE_REVS * revolution(),
    setSpeed(v) {
      speed = v;
    },
    setDensity(v) {
      density = v;
    },
    reset() {
      rand = mulberry32(1);
      t = 0;
      az = 0;
      acc = 0;
      fan.count = 0;
      clearBuffer(live);
      clearBuffer(memory);
      syncTargets();
      for (const s of targets) {
        s.lastHit = -1e9;
        s.lockT = -1e9;
      }
      robot = arena.robotPose(-WARM);
      while (t < WARM) step();
    },
    advanceTo(T) {
      if (T < t - STEP) sim.reset();
      while (t < T) step();
    },
  };
  return sim;
}
