/**
 * The Signal's simulation: scan, decode, lock, then a living state.
 *
 * `update(t, dt)` is a pure function of time apart from the pointer springs, so
 * a frozen frame and a live frame at the same `t` agree (the kit replays fixed
 * steps to reach a still frame). Per-particle output lands in typed arrays that
 * the renderer reads.
 */

import { clamp, hash } from "../../fx";
import { KIND, type Particles } from "./build";
import { DUST_I, NOISE_I } from "./glyphs";

export interface Pointer {
  on: boolean;
  x: number;
  y: number;
}

export interface SignalSim {
  readonly p: Particles;
  /** Per-frame output. */
  readonly sx: Float32Array;
  readonly sy: Float32Array;
  readonly ss: Float32Array;
  readonly al: Float32Array;
  readonly oc: Uint8Array;
  readonly och: Uint8Array;
  readonly vis: Uint8Array;
  readonly split: Float32Array;
  /** Where the specular sweep is, as a fraction of the name's width (-9: off). */
  swp: number;
  pulse(x: number, y: number): void;
  update(t: number, dt: number): void;
}

export interface SimOptions {
  W: number;
  H: number;
  pointer: Pointer;
  /** Motion is off: no pointer reaction, no sweep, no glitch. */
  still: () => boolean;
}

export function createSignalSim(p: Particles, o: SimOptions): SignalSim {
  const { n } = p;
  const sim: SignalSim = {
    p,
    sx: new Float32Array(n),
    sy: new Float32Array(n),
    ss: new Float32Array(n),
    al: new Float32Array(n),
    oc: new Uint8Array(n),
    och: new Uint8Array(n),
    vis: new Uint8Array(n),
    split: new Float32Array(n),
    swp: -9,
    pulse,
    update,
  };
  const ox = new Float32Array(n);
  const oy = new Float32Array(n);
  const pulses: Array<{ x: number; y: number; t0: number }> = [];
  let lastT = 0;
  let yaw = 0;
  let pitch = 0;

  function pulse(x: number, y: number): void {
    if (o.still()) return;
    pulses.push({ x, y, t0: lastT });
    if (pulses.length > 3) pulses.shift();
  }

  function update(t: number, dt: number): void {
    lastT = t;
    const { W, H, pointer: ptr } = o;
    const still = o.still();
    if (still) {
      pulses.length = 0;
    } else {
      for (let pi = pulses.length - 1; pi >= 0; pi--) {
        if (t - pulses[pi]!.t0 > 0.95) pulses.splice(pi, 1);
      }
    }
    const { fs, left0, rw, y0, rh, cx, cy, hx, hy, hz, ph, tApp, tLock, kind, col0, ch0, ba } = p;
    const { sx, sy, ss, al, oc, och, vis, split } = sim;

    // Perspective tilt: eases toward the pointer, plus a slow idle sway so the
    // name is never perfectly flat even with no pointer.
    const nxp = ptr.on ? clamp((ptr.x - W / 2) / (W / 2), -1, 1) : 0;
    const nyp = ptr.on ? clamp((ptr.y - H / 2) / (H / 2), -1, 1) : 0;
    const k = 1 - Math.exp(-dt * 4);
    yaw += (nxp * 0.17 + Math.sin(t * 0.35) * 0.035 - yaw) * k;
    pitch += (-nyp * 0.09 + Math.sin(t * 0.27 + 1) * 0.02 - pitch) * k;
    const cY = Math.cos(yaw);
    const sY = Math.sin(yaw);
    const cX = Math.cos(pitch);
    const sX = Math.sin(pitch);
    const F = fs * 8;
    const R = clamp(fs * 1.18, 92, 180);
    const R2 = R * R;
    const decay = Math.exp(-dt * 1.8);
    const rIn = 1 - Math.exp(-dt * 14);
    const rOut = 1 - Math.exp(-dt * 3.2);
    const stp = (t * 18) | 0;
    const dstp = (t * 1.6) | 0;
    // Specular sweep: off in still frames so they stay even.
    const swp = still ? -9 : ((t * 0.16) % 1.5) - 0.25;
    sim.swp = swp;

    // Rare slice glitch, a pure function of t: one 160 ms band shifts sideways.
    let gy0 = 0;
    let gy1 = -1;
    let gdx = 0;
    if (!still) {
      const g = Math.floor((t - 6) / 9);
      if (g >= 0) {
        const e = t - (6 + 9 * g + hash(g, 1) * 3);
        if (e >= 0 && e < 0.16) {
          gy0 = y0 + hash(g, 2) * rh * 0.6;
          gy1 = gy0 + rh * (0.22 + hash(g, 3) * 0.18);
          gdx = (hash(g, 4) - 0.5) * 2 * fs * 0.2;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const tp = tApp[i]!;
      if (t < tp) {
        vis[i] = 0;
        continue;
      }
      vis[i] = 1;
      const kd = kind[i];
      let c = col0[i]!;
      let ch = ch0[i]!;
      let a = ba[i]!;
      let sc = 1;
      let jx = 0;
      let jy = 0;
      let zj = 0;

      if (kd === KIND.front) {
        const tl = tLock[i]!;
        if (t < tl) {
          // decoding: scrambled glyphs
          const u = (t - tp) / (tl - tp);
          ch = NOISE_I[(hash(i, stp) * NOISE_I.length) | 0]!;
          c = hash(i, stp + 7) < 0.3 ? 3 : 2;
          a = 0.35 + 0.55 * u;
          const amp = (1 - u) * fs * 0.1;
          jx = (hash(i, stp + 1) - 0.5) * amp;
          jy = (hash(i, stp + 2) - 0.5) * amp * 0.6;
          zj = (1 - u) * fs * 0.2 * (hash(i, stp + 3) - 0.5);
        } else {
          const age = t - tl;
          if (age < 0.35) {
            // lock "pop"
            const pp = 1 - age / 0.35;
            c = 3;
            a = Math.min(1, a + 0.5 * pp);
            sc = 1 + 0.3 * pp;
          }
          const b = Math.exp(-(((hx[i]! - left0) / rw - swp) ** 2) / 0.0016);
          if (b > 0.12) {
            a = Math.min(1, a + 0.5 * b);
            if (b > 0.5) c = 3;
          }
        }
      } else if (kd === KIND.dust) {
        // slow shimmer, never locks
        const s2 = (dstp + ph[i]! * 3) | 0;
        ch = DUST_I[(hash(i, s2) * DUST_I.length) | 0]!;
        a *= (0.6 + 0.4 * Math.sin(t * 2 + ph[i]!)) * Math.min(1, (t - tp) * 2);
      } else {
        a *= Math.min(1, (t - tp) / 0.6);
      }

      // living z-wave travelling along x, then rotate + perspective project
      const z = hz[i]! + zj + Math.sin(t * 1.1 + ph[i]! * 0.3 + hx[i]! * 0.004) * fs * 0.035;
      const X = hx[i]! - cx;
      const Y = hy[i]! - cy;
      const x1 = X * cY + z * sY;
      const z1 = -X * sY + z * cY;
      const y2 = Y * cX - z1 * sX;
      const z2 = Y * sX + z1 * cX;
      const pr = F / (F - z2);
      let px = cx + x1 * pr + jx;
      let py = cy + y2 * pr + jy;

      // pointer: repel + slight swirl, per-particle spring back, chromatic split
      let tx = 0;
      let ty = 0;
      let f = 0;
      let rate = rOut;
      if (ptr.on && !still) {
        const dx = px - ptr.x;
        const dy = py - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const dd = Math.sqrt(d2) || 1;
          f = 1 - dd / R;
          f *= f;
          tx = (dx / dd) * f * R * 0.3 - (dy / dd) * f * R * 0.08;
          ty = (dy / dd) * f * R * 0.3 + (dx / dd) * f * R * 0.08;
          rate = rIn;
        }
      }
      if (!still && pulses.length > 0) {
        for (let pi = 0; pi < pulses.length; pi++) {
          const pl = pulses[pi]!;
          const age = t - pl.t0;
          if (age < 0 || age > 0.95) continue;
          const waveR = age * 460;
          const dx = px - pl.x;
          const dy = py - pl.y;
          const dd = Math.hypot(dx, dy) || 1;
          const dist = Math.abs(dd - waveR);
          if (dist < 56) {
            const fade = 1 - age / 0.95;
            const ring = (1 - dist / 56) * fade;
            const push = ring * fs * 0.24;
            tx += (dx / dd) * push;
            ty += (dy / dd) * push;
            if (ring > f) f = ring;
            rate = rIn;
          }
        }
      }
      ox[i] = ox[i]! + (tx - ox[i]!) * rate;
      oy[i] = oy[i]! + (ty - oy[i]!) * rate;
      let sp = split[i]! * decay;
      if (f > sp) sp = f;

      px += ox[i]!;
      py += oy[i]!;
      if (py > gy0 && py < gy1) {
        px += gdx;
        if (sp < 0.7) sp = 0.7;
      }
      split[i] = sp;
      sx[i] = px;
      sy[i] = py;
      ss[i] = sc * pr;
      al[i] = a;
      oc[i] = c;
      och[i] = ch;
    }
  }

  return sim;
}
