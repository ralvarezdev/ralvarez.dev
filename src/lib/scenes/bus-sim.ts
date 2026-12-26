/**
 * The decorative packets that travel the routes.
 *
 * A packet is only "distance travelled along a route", so its position, its
 * trail (the same polyline sampled a little further back) and its colour are
 * pure functions of that one number. The stream is seeded, so a given sequence
 * of steps always produces the same picture; that is what makes ?freeze
 * reproducible.
 *
 * These are decoration, not telemetry, and the scene says so.
 */

import { mulberry32 } from "../fx";
import type { Route } from "./bus-geometry";

export interface Packet {
  route: Route;
  /** Distance travelled along the route. May run past `route.length` while the trail drains out. */
  s: number;
  /** Speed, world units per second. */
  v: number;
}

export interface BusSim {
  readonly packets: readonly Packet[];
  /** Advance by `dt` seconds. `rate` scales how often new packets are sent (0 stops sending). */
  step(dt: number, rate: number): void;
  /** Launch a small interactive burst along routes touching `nodeId`. */
  burst(nodeId: string): void;
}

/** How far past the end a packet lives, so its trail can drain into the block. */
const DRAIN = 2;

export function createBusSim(routes: readonly (readonly (readonly Route[])[])[], seed = 20260): BusSim {
  const rnd = mulberry32(seed);
  const packets: Packet[] = [];
  // One lane per source; each sends on its own timer.
  const lanes = routes.map(() => ({ next: rnd() * 1.2 }));

  return {
    packets,
    step(dt, rate): void {
      for (const [i, lane] of lanes.entries()) {
        lane.next -= dt * rate;
        if (lane.next > 0) continue;
        lane.next += 0.75 + rnd() * 1.1; // mean ~1.3 s per lane at rate 1
        const toSinks = routes[i]!;
        const options = toSinks[Math.floor(rnd() * toSinks.length)] ?? [];
        const route = options[Math.floor(rnd() * options.length)];
        const v = 3.6 + rnd() * 1.2;
        if (route) packets.push({ route, s: 0, v });
      }
      for (let k = packets.length - 1; k >= 0; k--) {
        const p = packets[k]!;
        p.s += p.v * dt;
        if (p.s > p.route.length + DRAIN) packets.splice(k, 1);
      }
    },
    burst(nodeId): void {
      const matching = routes
        .flatMap((bySource) => bySource.flatMap((list) => list))
        .filter((r) => r.nodeIds.includes(nodeId));
      if (!matching.length) return;
      for (let k = 0; k < Math.min(2, matching.length); k++) {
        const r = matching[Math.floor(Math.random() * matching.length)]!;
        packets.push({ route: r, s: 0, v: 6.2 });
      }
    },
  };
}
