import { describe, expect, it } from 'vitest';
import { buildGeometry } from '../../src/lib/scenes/bus-geometry';
import { ARCHITECTURE } from '../../src/lib/scenes/bus-model';
import { insideFace } from '../../src/lib/scenes/bus-pick';
import { createBusSim } from '../../src/lib/scenes/bus-sim';
import type { ProjectedPrism } from '../../src/lib/scenes/bus-render';

const routes = buildGeometry(ARCHITECTURE).routes;

/** Run a sim for `seconds` at 60 steps a second and return what it sent, as a signature. */
function run(seed: number, seconds: number, rate = 1): string[] {
  const sim = createBusSim(routes, seed);
  const sent: string[] = [];
  const seen = new Set<unknown>();
  for (let i = 0; i < seconds * 60; i++) {
    sim.step(1 / 60, rate);
    for (const p of sim.packets) {
      if (seen.has(p)) continue;
      seen.add(p);
      sent.push(`${i}:${p.route.length.toFixed(3)}:${p.v.toFixed(3)}`);
    }
  }
  return sent;
}

describe('createBusSim', () => {
  it('sends the same packets from the same seed, so a frozen frame is reproducible', () => {
    expect(run(7, 20)).toEqual(run(7, 20));
  });
  it('sends different packets from a different seed', () => {
    expect(run(7, 20)).not.toEqual(run(8, 20));
  });
  it('sends nothing at rate 0', () => {
    expect(run(7, 20, 0)).toEqual([]);
  });
  it('sends more at a higher rate', () => {
    expect(run(7, 30, 3).length).toBeGreaterThan(run(7, 30, 1).length);
  });
  it('moves packets forward and drops them once their trail has drained', () => {
    const sim = createBusSim(routes, 7);
    for (let i = 0; i < 120; i++) sim.step(1 / 60, 1);
    const first = sim.packets[0]!;
    const s0 = first.s;
    sim.step(0.1, 0);
    expect(first.s).toBeGreaterThan(s0);
    // stop sending and let everything finish
    for (let i = 0; i < 60 * 30; i++) sim.step(1 / 60, 0);
    expect(sim.packets).toHaveLength(0);
  });
  it('keeps packet speed in the range the scene was tuned for', () => {
    const sim = createBusSim(routes, 7);
    for (let i = 0; i < 600; i++) sim.step(1 / 60, 1);
    for (const p of sim.packets) {
      expect(p.v).toBeGreaterThanOrEqual(3.6);
      expect(p.v).toBeLessThanOrEqual(4.8);
    }
  });
});

describe('insideFace', () => {
  // a unit square, then a "C" shape that is concave
  const sq = { x: [0, 10, 10, 0], y: [0, 0, 10, 10] } as unknown as ProjectedPrism;
  const concave = { x: [0, 10, 10, 5, 0], y: [0, 0, 10, 4, 10] } as unknown as ProjectedPrism;

  it('is true inside and false outside a convex face', () => {
    const idx = [0, 1, 2, 3];
    expect(insideFace(sq, idx, 5, 5)).toBe(true);
    expect(insideFace(sq, idx, 11, 5)).toBe(false);
    expect(insideFace(sq, idx, -1, 5)).toBe(false);
    expect(insideFace(sq, idx, 5, 11)).toBe(false);
  });
  it('handles a concave face (even-odd)', () => {
    const idx = [0, 1, 2, 3, 4];
    expect(insideFace(concave, idx, 8, 5)).toBe(true);
    expect(insideFace(concave, idx, 5, 8)).toBe(false);
  });
});
