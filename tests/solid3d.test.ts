import { describe, expect, it } from "vitest";
import { box, cylinder, hex, prism } from "../src/lib/fx/solid3d";

describe("solid3d primitive builders", () => {
  it("builds a box with 8 vertices, 6 faces, and outward unit normals", () => {
    const b = box(-1, 1, 0, 2, -3, 3);
    expect(b.verts).toHaveLength(8);
    expect(b.faces).toHaveLength(6);
    expect(b.faces.filter((f) => f.top)).toHaveLength(1);
    for (const f of b.faces) {
      const len = Math.hypot(f.normal[0], f.normal[1], f.normal[2]);
      expect(len).toBeCloseTo(1, 5);
    }
  });

  it("builds a hex prism with 12 vertices and 8 faces", () => {
    const h = hex(0, 0, 2, 0, 1);
    expect(h.verts).toHaveLength(12);
    expect(h.faces).toHaveLength(8);
    const side = h.faces.filter((f) => !f.top && f.normal[1] === 0);
    expect(side).toHaveLength(6);
    for (const f of side) {
      // Normal points outward away from origin (0, 0).
      expect(f.normal[0] * f.center[0] + f.normal[2] * f.center[2]).toBeGreaterThan(0);
    }
  });

  it("builds an n-sided cylinder and arbitrary extruded polygon prism", () => {
    const c = cylinder(2, -1, 0.5, 0, 3, 10);
    expect(c.verts).toHaveLength(20);
    expect(c.faces).toHaveLength(12);

    const tri = prism(
      [
        [0, 0],
        [4, 0],
        [0, 4],
      ],
      -1,
      1,
    );
    expect(tri.verts).toHaveLength(6);
    expect(tri.faces).toHaveLength(5);
  });
});
