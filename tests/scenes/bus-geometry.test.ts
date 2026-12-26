import { describe, expect, it } from 'vitest';
import { box, buildGeometry, hex, prism, routePosition, type Route } from '../../src/lib/scenes/bus-geometry';
import { ARCHITECTURE } from '../../src/lib/scenes/bus-model';

describe('prism', () => {
  it('extrudes a polygon: a top, a bottom and one side per edge', () => {
    const p = box(0, 2, 0, 1, 0, 2);
    expect(p.verts).toHaveLength(8);
    expect(p.faces).toHaveLength(6);
    expect(p.faces.filter((f) => f.top)).toHaveLength(1);
  });
  it('has outward unit normals whatever the winding of the polygon', () => {
    const square = [[0, 0], [2, 0], [2, 2], [0, 2]] as const;
    for (const poly of [square, [...square].reverse()]) {
      const p = prism(poly, 0, 1);
      const cx = 1;
      const cz = 1;
      for (const f of p.faces) {
        expect(Math.hypot(...f.normal)).toBeCloseTo(1, 10);
        if (f.normal[1] === 0) {
          const out = f.normal[0] * (f.center[0] - cx) + f.normal[2] * (f.center[2] - cz);
          expect(out).toBeGreaterThan(0);
        }
      }
    }
  });
  it('builds a hexagon of six sides at the given radius', () => {
    const h = hex(0, 0, 3, 0, 1);
    expect(h.verts).toHaveLength(12);
    expect(h.faces).toHaveLength(8);
    for (const [x, , z] of h.verts) expect(Math.hypot(x, z)).toBeCloseTo(3, 10);
  });
});

describe('routePosition', () => {
  const route: Route = {
    points: [[0, 0, 0], [4, 0, 0], [4, 3, 0]],
    cum: [0, 4, 7],
    length: 7,
    viaBus: false,
    nodeIds: [],
  };
  const at = (s: number) => routePosition(route, s, [0, 0, 0]);

  it('starts and ends on the end points', () => {
    expect(at(0)).toEqual([0, 0, 0]);
    expect(at(7)).toEqual([4, 3, 0]);
  });
  it('interpolates within a segment and turns the corner', () => {
    expect(at(2)).toEqual([2, 0, 0]);
    expect(at(4)).toEqual([4, 0, 0]);
    expect(at(5.5)[1]).toBeCloseTo(1.5, 10);
  });
  it('clamps before the start and past the end, so a draining packet stays on the route', () => {
    expect(at(-5)).toEqual([0, 0, 0]);
    expect(at(99)).toEqual([4, 3, 0]);
  });
  it('writes into the array it is given', () => {
    const out: [number, number, number] = [9, 9, 9];
    expect(routePosition(route, 1, out)).toBe(out);
  });
});

describe('buildGeometry of the shipped architecture', () => {
  const geo = buildGeometry(ARCHITECTURE);

  it('makes a pickable object for every node', () => {
    for (const n of ARCHITECTURE.nodes) expect(geo.byNode.has(n.id), n.id).toBe(true);
  });
  it('routes every source to every sink, with at least one path each', () => {
    const sources = ARCHITECTURE.nodes.filter((n) => n.stage === 'source').length;
    const sinks = ARCHITECTURE.nodes.filter((n) => n.stage === 'sink').length;
    expect(geo.routes).toHaveLength(sources);
    for (const toSinks of geo.routes) {
      expect(toSinks).toHaveLength(sinks);
      for (const alternatives of toSinks) expect(alternatives.length).toBeGreaterThan(0);
    }
  });
  it('gives every route a length that matches its cumulative table', () => {
    for (const route of geo.routes.flat(2)) {
      expect(route.length).toBeGreaterThan(0);
      expect(route.cum).toHaveLength(route.points.length);
      expect(route.cum.at(-1)).toBeCloseTo(route.length, 10);
      for (let i = 1; i < route.cum.length; i++) expect(route.cum[i]!).toBeGreaterThanOrEqual(route.cum[i - 1]!);
    }
  });
  it('runs packets from the left of the scene to the right', () => {
    for (const route of geo.routes.flat(2)) {
      expect(route.points[0]![0]).toBeLessThan(route.points.at(-1)![0]);
    }
  });
  it('refuses an architecture it could not draw', () => {
    const bad = { ...ARCHITECTURE, links: [...ARCHITECTURE.links, { from: 'nope', to: 'nada' }] };
    expect(() => buildGeometry(bad)).toThrow(/unknown node/);
  });
});
