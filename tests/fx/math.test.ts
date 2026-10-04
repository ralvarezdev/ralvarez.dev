import { describe, expect, it } from 'vitest';
import { clamp, damp, hash, lerp, mulberry32 } from '../../src/lib/fx/math';

describe('clamp', () => {
  it('passes a value inside the range through', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
  it('pins values outside the range to the nearest bound', () => {
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });
});

describe('lerp', () => {
  it('hits both ends and the midpoint', () => {
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 1)).toBe(20);
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
  it('extrapolates outside 0..1', () => {
    expect(lerp(0, 10, 2)).toBe(20);
  });
});

describe('damp', () => {
  it('does not move for dt = 0', () => {
    expect(damp(3, 9, 5, 0)).toBe(3);
  });
  it('approaches the target without overshooting', () => {
    const v = damp(0, 10, 4, 0.1);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(10);
  });
  it('is frame-rate independent: one 100 ms step equals ten 10 ms steps', () => {
    let stepped = 0;
    for (let i = 0; i < 10; i++) stepped = damp(stepped, 10, 4, 0.01);
    expect(stepped).toBeCloseTo(damp(0, 10, 4, 0.1), 10);
  });
});

describe('hash', () => {
  it('is deterministic', () => {
    expect(hash(7, 3)).toBe(hash(7, 3));
  });
  it('stays in [0, 1)', () => {
    for (let a = -50; a < 50; a++) {
      for (let b = 0; b < 20; b++) {
        const h = hash(a, b);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThan(1);
      }
    }
  });
  it('depends on both arguments', () => {
    expect(hash(1, 2)).not.toBe(hash(2, 1));
    expect(hash(1, 2)).not.toBe(hash(1, 3));
  });
  it('is spread across the range', () => {
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < 5000; i++) buckets[Math.floor(hash(i) * 10)]++;
    for (const n of buckets) expect(n).toBeGreaterThan(350);
  });
});

describe('mulberry32', () => {
  it('replays the same stream from the same seed', () => {
    const a = mulberry32(1234);
    const b = mulberry32(1234);
    expect([a(), a(), a(), a()]).toEqual([b(), b(), b(), b()]);
  });
  it('gives different streams for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
  it('stays in [0, 1)', () => {
    const r = mulberry32(99);
    for (let i = 0; i < 2000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
