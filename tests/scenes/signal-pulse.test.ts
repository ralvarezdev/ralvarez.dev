import { describe, expect, it } from "vitest";
import { KIND, type Particles } from "../../src/lib/scenes/signal/build";
import { createSignalSim } from "../../src/lib/scenes/signal/sim";

function makeParticles(): Particles {
  return {
    n: 1,
    grid: 4,
    fs: 120,
    rw: 300,
    rh: 120,
    left0: 50,
    y0: 100,
    cx: 200,
    cy: 160,
    hx: new Float32Array([220]),
    hy: new Float32Array([160]),
    hz: new Float32Array([0]),
    ph: new Float32Array([0]),
    tApp: new Float32Array([0]),
    tLock: new Float32Array([0]),
    kind: new Uint8Array([KIND.front]),
    col0: new Uint8Array([0]),
    ch0: new Uint8Array([0]),
    ba: new Float32Array([1]),
  };
}

describe("signal pulse shockwave", () => {
  it("displaces particles and raises split when live", () => {
    const base = createSignalSim(makeParticles(), {
      W: 400,
      H: 300,
      pointer: { on: false, x: 0, y: 0 },
      still: () => false,
    });
    const pulsed = createSignalSim(makeParticles(), {
      W: 400,
      H: 300,
      pointer: { on: false, x: 0, y: 0 },
      still: () => false,
    });

    base.update(5, 1 / 60);
    pulsed.update(5, 1 / 60);
    pulsed.pulse(200, 160);
    base.update(5.05, 1 / 60);
    pulsed.update(5.05, 1 / 60);

    expect(Math.abs(pulsed.sx[0]! - base.sx[0]!)).toBeGreaterThan(0.5);
    expect(pulsed.split[0]!).toBeGreaterThan(0);
  });

  it("is a no-op when reduced motion / still mode is active", () => {
    const base = createSignalSim(makeParticles(), {
      W: 400,
      H: 300,
      pointer: { on: false, x: 0, y: 0 },
      still: () => true,
    });
    const pulsed = createSignalSim(makeParticles(), {
      W: 400,
      H: 300,
      pointer: { on: false, x: 0, y: 0 },
      still: () => true,
    });

    base.update(5, 1 / 60);
    pulsed.update(5, 1 / 60);
    pulsed.pulse(200, 160);
    base.update(5.05, 1 / 60);
    pulsed.update(5.05, 1 / 60);

    expect(pulsed.sx[0]).toBe(base.sx[0]);
    expect(pulsed.sy[0]).toBe(base.sy[0]);
    expect(pulsed.split[0]).toBe(0);
  });
});
