/**
 * Hit-testing for the bus scene.
 *
 * Reuses the faces the renderer projected for the last frame, so there is no
 * second projection and no ray casting: a point is "on" a node when it falls
 * inside one of that node's front-facing faces, and when several overlap the
 * face nearest the camera wins.
 */

import type { Item, ProjectedPrism } from "./bus-render";

/** Even-odd point-in-polygon over a face's projected vertices. */
export function insideFace(sp: ProjectedPrism, idx: readonly number[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = idx.length - 1; i < idx.length; j = i++) {
    const xi = sp.x[idx[i]!]!;
    const yi = sp.y[idx[i]!]!;
    const xj = sp.x[idx[j]!]!;
    const yj = sp.y[idx[j]!]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The id of the node under (x, y) in canvas CSS px, or null. */
export function pickNode(items: readonly Item[], x: number, y: number): string | null {
  let best: string | null = null;
  let bestDepth = Number.POSITIVE_INFINITY;
  for (const item of items) {
    const id = item.obj.nodeId;
    if (!id) continue;
    item.obj.prisms.forEach((pr, i) => {
      const sp = item.prisms[i]!;
      pr.faces.forEach((f, k) => {
        if (!sp.front[k] || !insideFace(sp, f.idx, x, y)) return;
        let depth = 0;
        for (const v of f.idx) depth += sp.depth[v]!;
        depth /= f.idx.length;
        if (depth < bestDepth) {
          bestDepth = depth;
          best = id;
        }
      });
    });
  }
  return best;
}
