import { describe, expect, it } from 'vitest';
import {
  addImpulse,
  blendVelocity,
  clampState,
  distFromPinch,
  distFromWheel,
  easeDist,
  integrateInertia,
  shortestAngle,
  wheelPixels,
  wrapAngle,
  type OrbitLimits,
  type OrbitState,
} from '../../src/lib/fx/orbit';

const limits: OrbitLimits = { minPitch: -1, maxPitch: 1, minDist: 2, maxDist: 20 };
const state = (over: Partial<OrbitState> = {}): OrbitState => ({
  yaw: 0,
  pitch: 0,
  dist: 10,
  vYaw: 0,
  vPitch: 0,
  distTarget: 10,
  ...over,
});
const inertia = { inertiaDecay: 3.2, stopBelow: 1e-3 };

describe('wrapAngle and shortestAngle', () => {
  it('leaves small angles alone', () => {
    expect(wrapAngle(1)).toBeCloseTo(1, 12);
    expect(wrapAngle(-1)).toBeCloseTo(-1, 12);
  });
  it('folds whole turns away', () => {
    expect(wrapAngle(Math.PI * 2 * 3 + 0.5)).toBeCloseTo(0.5, 10);
    expect(wrapAngle(-Math.PI * 2 * 2 - 0.5)).toBeCloseTo(-0.5, 10);
  });
  it('always lands in [-PI, PI]', () => {
    for (let a = -30; a <= 30; a += 0.37) {
      const w = wrapAngle(a);
      expect(w).toBeGreaterThanOrEqual(-Math.PI - 1e-12);
      expect(w).toBeLessThanOrEqual(Math.PI + 1e-12);
    }
  });
  it('takes the short way round', () => {
    expect(shortestAngle(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2, 10);
    expect(shortestAngle(Math.PI * 2 - 0.1, 0.1)).toBeCloseTo(0.2, 10);
  });
});

describe('integrateInertia', () => {
  it('ignores a non-positive dt', () => {
    const s = state({ vYaw: 2 });
    integrateInertia(s, 0, inertia);
    integrateInertia(s, -1, inertia);
    expect(s.yaw).toBe(0);
    expect(s.vYaw).toBe(2);
  });
  it('moves in the direction of the velocity and slows down', () => {
    const s = state({ vYaw: 2, vPitch: -1 });
    integrateInertia(s, 0.1, inertia);
    expect(s.yaw).toBeGreaterThan(0);
    expect(s.pitch).toBeLessThan(0);
    expect(s.vYaw).toBeLessThan(2);
    expect(s.vYaw).toBeGreaterThan(0);
  });
  it('is frame-rate independent: one 100 ms step equals ten 10 ms steps', () => {
    const one = state({ vYaw: 2, vPitch: 1 });
    const ten = state({ vYaw: 2, vPitch: 1 });
    integrateInertia(one, 0.1, inertia);
    for (let i = 0; i < 10; i++) integrateInertia(ten, 0.01, inertia);
    expect(ten.yaw).toBeCloseTo(one.yaw, 10);
    expect(ten.pitch).toBeCloseTo(one.pitch, 10);
    expect(ten.vYaw).toBeCloseTo(one.vYaw, 10);
  });
  it('snaps tiny speeds to zero so the loop can go idle', () => {
    const s = state({ vYaw: 0.0009, vPitch: -0.0009 });
    integrateInertia(s, 0.016, inertia);
    expect(s.vYaw).toBe(0);
    expect(s.vPitch).toBe(0);
  });
  it('travels at most v0 / k in total', () => {
    const s = state({ vYaw: 3 });
    for (let i = 0; i < 2000; i++) integrateInertia(s, 0.016, { ...inertia, stopBelow: 0 });
    expect(s.yaw).toBeCloseTo(3 / 3.2, 6);
  });
});

describe('clampState', () => {
  it('clamps pitch and zeroes a velocity pushing into the limit', () => {
    const s = state({ pitch: 1.4, vPitch: 2 });
    clampState(s, limits);
    expect(s.pitch).toBe(1);
    expect(s.vPitch).toBe(0);
  });
  it('keeps a velocity that points back inside', () => {
    const s = state({ pitch: 1.4, vPitch: -2 });
    clampState(s, limits);
    expect(s.pitch).toBe(1);
    expect(s.vPitch).toBe(-2);
  });
  it('handles the lower limit too', () => {
    const s = state({ pitch: -3, vPitch: -1 });
    clampState(s, limits);
    expect(s.pitch).toBe(-1);
    expect(s.vPitch).toBe(0);
  });
  it('clamps distance and its target', () => {
    const s = state({ dist: 0.5, distTarget: 99 });
    clampState(s, limits);
    expect(s.dist).toBe(2);
    expect(s.distTarget).toBe(20);
  });
  it('leaves yaw free', () => {
    const s = state({ yaw: 50 });
    clampState(s, limits);
    expect(s.yaw).toBe(50);
  });
});

describe('blendVelocity', () => {
  it('blends the new sample into the old one', () => {
    // instant = 1 / 0.1 = 10; 0 * 0.6 + 10 * 0.4
    expect(blendVelocity(0, 1, 0.1, 100)).toBeCloseTo(4, 10);
  });
  it('caps at maxSpeed in both directions', () => {
    expect(blendVelocity(0, 1000, 0.016, 3)).toBe(3);
    expect(blendVelocity(0, -1000, 0.016, 3)).toBe(-3);
  });
  it('does not divide by zero on two events in the same millisecond', () => {
    expect(Number.isFinite(blendVelocity(0, 1, 0, 100))).toBe(true);
  });
});

describe('addImpulse', () => {
  it('adds and caps', () => {
    expect(addImpulse(0, 1, 3)).toBe(1);
    expect(addImpulse(2.5, 1, 3)).toBe(3);
    expect(addImpulse(-2.5, -1, 3)).toBe(-3);
  });
});

describe('wheelPixels', () => {
  it('passes pixel deltas through and converts lines and pages', () => {
    expect(wheelPixels(10, 0, 800)).toBe(10);
    expect(wheelPixels(3, 1, 800)).toBe(48);
    expect(wheelPixels(1, 2, 800)).toBe(800);
  });
});

describe('distFromWheel', () => {
  it('scrolling down moves away, up comes closer', () => {
    expect(distFromWheel(10, 100, 0.0015)).toBeGreaterThan(10);
    expect(distFromWheel(10, -100, 0.0015)).toBeLessThan(10);
  });
  it('is symmetric in log space', () => {
    expect(distFromWheel(distFromWheel(10, 120, 0.0015), -120, 0.0015)).toBeCloseTo(10, 10);
  });
  it('caps the exponent so an absurd delta stays finite and positive', () => {
    const far = distFromWheel(10, 1e9, 0.0015);
    const near = distFromWheel(10, -1e9, 0.0015);
    expect(far).toBeCloseTo(10 * Math.exp(4), 6);
    expect(near).toBeCloseTo(10 * Math.exp(-4), 10);
    expect(near).toBeGreaterThan(0);
  });
});

describe('distFromPinch', () => {
  it('fingers apart bring the camera closer, together push it away', () => {
    expect(distFromPinch(10, 100, 200)).toBe(5);
    expect(distFromPinch(10, 100, 50)).toBe(20);
  });
  it('keeps the start distance if a span is degenerate', () => {
    expect(distFromPinch(10, 0, 50)).toBe(10);
    expect(distFromPinch(10, 100, 0)).toBe(10);
  });
});

describe('easeDist', () => {
  it('moves toward the target without overshooting', () => {
    const d = easeDist(10, 4, 9, 0.05);
    expect(d).toBeLessThan(10);
    expect(d).toBeGreaterThan(4);
  });
  it('eases in log space: the same ratio takes the same time near and far', () => {
    const near = easeDist(2, 1, 9, 0.1) / 2;
    const far = easeDist(200, 100, 9, 0.1) / 200;
    expect(near).toBeCloseTo(far, 10);
  });
  it('is frame-rate independent', () => {
    let d = 10;
    for (let i = 0; i < 10; i++) d = easeDist(d, 4, 9, 0.01);
    expect(d).toBeCloseTo(easeDist(10, 4, 9, 0.1), 10);
  });
});
