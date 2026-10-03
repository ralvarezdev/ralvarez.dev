/**
 * Small numeric helpers shared by every scene.
 *
 * Nothing here touches the DOM, so these are safe to import from Astro
 * frontmatter as well as from client scripts.
 */

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Frame-rate independent exponential approach: `k` is "per second", not "per frame". */
export const damp = (current: number, target: number, k: number, dt: number): number =>
  current + (target - current) * (1 - Math.exp(-k * dt));

/**
 * Deterministic hash of two integers to [0, 1).
 *
 * Used instead of Math.random so a given (particle, step) always yields the
 * same value. That is what makes a frozen frame reproducible and keeps a
 * resize from reshuffling a scene.
 */
export function hash(a: number, b = 0): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return (h >>> 0) / 4294967296;
}

/** Seeded generator for scenes that want a stream rather than a lookup. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Vec3 = readonly [number, number, number];
