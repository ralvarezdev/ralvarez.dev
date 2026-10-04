import { describe, expect, it } from 'vitest';
import { createCamera, newProjected, project } from '../../src/lib/fx/projection';

describe('createCamera', () => {
  it('has defaults and lets any of them be overridden', () => {
    const cam = createCamera({ dist: 25, cx: 400 });
    expect(cam.dist).toBe(25);
    expect(cam.cx).toBe(400);
    expect(cam.focal).toBe(800);
    expect(cam.target).toEqual([0, 0, 0]);
  });
});

describe('project', () => {
  const cam = createCamera({ yaw: 0, pitch: 0, dist: 10, focal: 800, cx: 400, cy: 300 });

  it('puts the target at the screen centre, dist in front of the camera', () => {
    const p = project(cam, [0, 0, 0]);
    expect(p.visible).toBe(true);
    expect(p.x).toBeCloseTo(400, 10);
    expect(p.y).toBeCloseTo(300, 10);
    expect(p.depth).toBeCloseTo(10, 10);
    expect(p.scale).toBeCloseTo(80, 10);
  });

  it('follows a moving target', () => {
    const moved = createCamera({ ...cam, target: [3, 0, 0] });
    const p = project(moved, [3, 0, 0]);
    expect(p.x).toBeCloseTo(400, 10);
  });

  it('draws +x to the right and +y up (screen y grows downward)', () => {
    const right = project(cam, [1, 0, 0]);
    const up = project(cam, [0, 1, 0]);
    expect(right.x).toBeGreaterThan(400);
    expect(up.y).toBeLessThan(300);
  });

  it('makes nearer things larger: a point toward the camera has more scale', () => {
    const near = project(cam, [0, 0, 4]);
    const far = project(cam, [0, 0, -4]);
    expect(near.scale).toBeGreaterThan(far.scale);
    expect(near.depth).toBeCloseTo(6, 10);
    expect(far.depth).toBeCloseTo(14, 10);
  });

  it('turning the scene a quarter turn about y sends +x away from the camera', () => {
    const turned = createCamera({ ...cam, yaw: Math.PI / 2 });
    const p = project(turned, [1, 0, 0]);
    expect(p.depth).toBeCloseTo(11, 10);
    expect(p.x).toBeCloseTo(400, 8);
  });

  it('raising the pitch lifts the camera: the floor tilts away, near points drop and far ones rise', () => {
    const raised = createCamera({ ...cam, pitch: 0.6 });
    expect(project(raised, [0, 0, 3]).y).toBeGreaterThan(project(cam, [0, 0, 3]).y);
    expect(project(raised, [0, 0, -3]).y).toBeLessThan(project(cam, [0, 0, -3]).y);
  });

  it('flags points behind the camera and parks them at the centre', () => {
    const p = project(cam, [0, 0, 11]);
    expect(p.visible).toBe(false);
    expect(p.scale).toBe(0);
    expect(p.x).toBe(400);
    expect(p.y).toBe(300);
  });

  it('writes into the object it is given and returns it, so a frame allocates nothing', () => {
    const out = newProjected();
    expect(project(cam, [1, 1, 1], out)).toBe(out);
    expect(out.visible).toBe(true);
  });
});
