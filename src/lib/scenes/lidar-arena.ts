/**
 * The generated arena the lidar scene scans, and the route the robot drives.
 *
 * Schematic by design: a WRO Future Engineers-style field (outer wall, an inner
 * wall block, six coloured pillars, a parking slot), with heights exaggerated so
 * the vertical structure reads. Nothing here is measured or recorded.
 *
 * Pure data and maths: no DOM, no canvas, no randomness, so the same arena is
 * built every time and a frozen frame is reproducible.
 *
 * Coordinates are the simulation's own (x, z on the floor, y up). The renderer
 * mirrors z when it projects, because the kit camera looks down -z.
 */

/** Point classes. The value is also the colour-bucket row in the renderer. */
export const PointClass = {
  Floor: 0,
  Wall: 1,
  Red: 2,
  Green: 3,
  Slot: 4,
  /** The sweep's leading edge: never stored, only chosen at draw time. */
  Head: 5,
} as const;
export type PointClassId = (typeof PointClass)[keyof typeof PointClass];
export const POINT_CLASS_COUNT = 6;

/** A vertical wall segment the rays hit. `target` indexes `Arena.targets`, -1 for none. */
export interface Segment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** Wall height above the floor. */
  h: number;
  target: number;
  cls: PointClassId;
}

/** Axis-aligned box: x0, y0, z0, x1, y1, z1. */
export type Box = readonly [number, number, number, number, number, number];

/** Something the detector "recognises": it gets a lock-on box and a label. */
export interface Target {
  label: string;
  cls: PointClassId;
  box: Box;
}

export interface RobotPose {
  x: number;
  z: number;
  /** Heading in radians, smoothed through the swerves. */
  hd: number;
}

export interface Arena {
  readonly segments: Segment[];
  readonly targets: Target[];
  /** Pose after the robot has driven for `elapsed` seconds from its start. */
  robotPose(elapsed: number): RobotPose;
  /** Add a temporary interactive pillar (capped at 2). Returns false if at cap. */
  addObstacle(x: number, z: number, cls: PointClassId): boolean;
  /** Remove all temporary interactive pillars. */
  clearObstacles(): void;
  /** Count of active temporary interactive pillars. */
  obstacleCount(): number;
}

/** Height of the lidar puck above the floor. Exaggerated, like everything else. */
export const SENSOR_H = 1;

const OUTER = 12;
const INNER = 4;
const WALL_H = 1.5;
const PILLAR_H = 1.7;
const SLOT_H = 0.9;
const PILLAR_HALF = 0.4;
/** Lane centre-line half extent and corner radius of the rounded-square loop. */
const LANE = 8;
const CORNER_R = 2.8;
/** Spacing of the baseline path samples. */
const PATH_STEP = 0.15;
const ROBOT_SPEED = 1.3;
/** Fraction of the lap at which the robot starts (out of the bay). */
const START_LAP = 0.04;

/** [lap fraction, lateral shift from lane centre, colour]: red keeps right, green keeps left. */
const PILLARS: ReadonlyArray<readonly [number, number, PointClassId]> = [
  [0.09, 0.7, PointClass.Green],
  [0.31, -0.6, PointClass.Red],
  [0.44, 0.5, PointClass.Green],
  [0.6, -0.7, PointClass.Red],
  [0.74, 0.6, PointClass.Green],
  [0.91, -0.5, PointClass.Red],
];

type Pt = readonly [number, number];

/** The four sides of an axis-aligned rectangle as [ax, az, bx, bz] segments. */
function rectSides(x0: number, z0: number, x1: number, z1: number): Array<[number, number, number, number]> {
  return [
    [x0, z0, x1, z0],
    [x1, z0, x1, z1],
    [x1, z1, x0, z1],
    [x0, z1, x0, z0],
  ];
}

/** The rounded-square lane as evenly spaced points, each with its outward normal. */
function buildLane(): { base: Pt[]; normal: Pt[] } {
  const base: Pt[] = [];
  const normal: Pt[] = [];
  const push = (x: number, z: number, nx: number, nz: number): void => {
    base.push([x, z]);
    normal.push([nx, nz]);
  };
  const line = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number): void => {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / PATH_STEP);
    for (let i = 0; i < n; i++) push(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, nx, nz);
  };
  const arc = (cx: number, cz: number, a0: number): void => {
    const n = Math.ceil((CORNER_R * Math.PI) / 2 / PATH_STEP);
    for (let i = 0; i < n; i++) {
      const a = a0 + ((Math.PI / 2) * i) / n;
      push(cx + Math.cos(a) * CORNER_R, cz + Math.sin(a) * CORNER_R, Math.cos(a), Math.sin(a));
    }
  };
  const h = LANE;
  const r = CORNER_R;
  line(-h + r, -h, h - r, -h, 0, -1);
  arc(h - r, -h + r, -Math.PI / 2);
  line(h, -h + r, h, h - r, 1, 0);
  arc(h - r, h - r, 0);
  line(h - r, h, -h + r, h, 0, 1);
  arc(-h + r, h - r, Math.PI / 2);
  line(-h, h - r, -h, -h + r, -1, 0);
  arc(-h + r, -h + r, Math.PI);
  return { base, normal };
}

export function buildArena(): Arena {
  const segments: Segment[] = [];
  const targets: Target[] = [];

  const addSides = (
    sides: ReadonlyArray<readonly [number, number, number, number]>,
    h: number,
    target: number,
    cls: PointClassId,
  ): void => {
    for (const [ax, az, bx, bz] of sides) segments.push({ ax, az, bx, bz, h, target, cls });
  };
  const addTarget = (label: string, cls: PointClassId, box: Box): number => targets.push({ label, cls, box }) - 1;

  // Outer wall: geometry only, no lock-on box.
  addSides(rectSides(-OUTER, -OUTER, OUTER, OUTER), WALL_H, -1, PointClass.Wall);

  // Inner wall block. Anything behind it stays dark until the robot drives round.
  const inner = addTarget("wall", PointClass.Wall, [-INNER, 0, -INNER, INNER, WALL_H, INNER]);
  addSides(rectSides(-INNER, -INNER, INNER, INNER), WALL_H, inner, PointClass.Wall);

  // Parking slot: two short walls off the near outer wall.
  const slot = addTarget("parking slot", PointClass.Slot, [5.6, 0, -OUTER, 9.2, SLOT_H, -9.2]);
  addSides(
    [
      [5.6, -OUTER, 5.6, -9.2],
      [9.2, -OUTER, 9.2, -9.2],
    ],
    SLOT_H,
    slot,
    PointClass.Slot,
  );

  // Baseline lane first: the pillars are placed relative to it, then bend it.
  const { base, normal } = buildLane();
  const count = base.length;
  const offset = new Float32Array(count);
  for (const [lap, lateral, cls] of PILLARS) {
    const i0 = Math.round(lap * count) % count;
    const basePt = base[i0];
    const normPt = normal[i0];
    if (!basePt || !normPt) continue;
    const [bx, bz] = basePt;
    const [nx, nz] = normPt;
    const px = bx + nx * lateral;
    const pz = bz + nz * lateral;
    const id = addTarget(cls === PointClass.Red ? "pillar · red" : "pillar · green", cls, [
      px - PILLAR_HALF,
      0,
      pz - PILLAR_HALF,
      px + PILLAR_HALF,
      PILLAR_H,
      pz + PILLAR_HALF,
    ]);
    addSides(rectSides(px - PILLAR_HALF, pz - PILLAR_HALF, px + PILLAR_HALF, pz + PILLAR_HALF), PILLAR_H, id, cls);

    // Gaussian swerve along arc length: outward for red, inward for green.
    const sign = cls === PointClass.Red ? 1 : -1;
    for (let i = 0; i < count; i++) {
      const step = Math.min(Math.abs(i - i0), count - Math.abs(i - i0));
      const d = step * PATH_STEP;
      offset[i] = (offset[i] ?? 0) + sign * 2 * Math.exp(-(d * d) / (2 * 1.7 * 1.7));
    }
  }

  // Final path and its cumulative length, for constant-speed travel.
  const path: Pt[] = base.map((b, i) => {
    const nrm = normal[i] ?? [0, 0];
    const off = offset[i] ?? 0;
    return [b[0] + nrm[0] * off, b[1] + nrm[1] * off];
  });
  const cumulative: number[] = [0];
  for (let i = 1; i <= count; i++) {
    const a = path[i - 1] ?? [0, 0];
    const b = path[i % count] ?? a;
    const prev = cumulative[i - 1] ?? 0;
    cumulative.push(prev + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const lap = cumulative[count] ?? 1;

  function robotPose(elapsed: number): RobotPose {
    const s = (((START_LAP * lap + ROBOT_SPEED * elapsed) % lap) + lap) % lap;
    let lo = 0;
    let hi = count;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if ((cumulative[mid] ?? 0) <= s) lo = mid;
      else hi = mid;
    }
    const cLo = cumulative[lo] ?? 0;
    const cHi = cumulative[lo + 1] ?? cLo;
    const u = (s - cLo) / (cHi - cLo || 1);
    const a = path[lo] ?? [0, 0];
    const b = path[(lo + 1) % count] ?? a;
    // Heading from a short look-ahead and look-behind stays smooth through the swerves.
    const ahead = path[(lo + 8) % count] ?? b;
    const behind = path[(lo + count - 8) % count] ?? a;
    return {
      x: a[0] + (b[0] - a[0]) * u,
      z: a[1] + (b[1] - a[1]) * u,
      hd: Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]),
    };
  }

  const baseSegmentCount = segments.length;
  const baseTargetCount = targets.length;
  const MAX_CUSTOM_OBSTACLES = 2;
  let customCount = 0;

  function addObstacle(x: number, z: number, cls: PointClassId): boolean {
    if (customCount >= MAX_CUSTOM_OBSTACLES) return false;
    const cx = Math.max(-OUTER + 1.2, Math.min(OUTER - 1.2, x));
    const cz = Math.max(-OUTER + 1.2, Math.min(OUTER - 1.2, z));
    if (Math.abs(cx) < INNER + 0.8 && Math.abs(cz) < INNER + 0.8) return false;
    const id = addTarget(cls === PointClass.Red ? "pillar · red (demo)" : "pillar · green (demo)", cls, [
      cx - PILLAR_HALF,
      0,
      cz - PILLAR_HALF,
      cx + PILLAR_HALF,
      PILLAR_H,
      cz + PILLAR_HALF,
    ]);
    addSides(rectSides(cx - PILLAR_HALF, cz - PILLAR_HALF, cx + PILLAR_HALF, cz + PILLAR_HALF), PILLAR_H, id, cls);
    customCount += 1;
    return true;
  }

  function clearObstacles(): void {
    segments.length = baseSegmentCount;
    targets.length = baseTargetCount;
    customCount = 0;
  }

  return { segments, targets, robotPose, addObstacle, clearObstacles, obstacleCount: () => customCount };
}
