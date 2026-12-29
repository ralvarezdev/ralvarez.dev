import { describe, expect, it } from "vitest";
import {
  groupStages,
  hexInnerPoints,
  hexPoints,
  M_ANCHOR_BASE,
  M_ANCHOR_SINGLE,
  M_ANCHOR_SPAN,
  mAnchor,
  sparkFillPath,
} from "../src/lib/diagram-geometry";
import type { DiagNode } from "../src/lib/project-diagrams";

const node = (id: string, x: number, y: number): DiagNode => ({
  id,
  x,
  y,
  w: 100,
  h: 40,
  kind: "card",
  title: id,
  tone: "accent",
});

describe("diagram geometry helpers", () => {
  it("builds six-vertex outer and inner hex polygons", () => {
    expect(hexPoints(160, 60).split(" ")).toHaveLength(6);
    expect(hexInnerPoints(160, 60).split(" ")).toHaveLength(6);
  });

  it("closes sparkline area fill paths along the baseline", () => {
    expect(sparkFillPath("M 18 40 L 100 20", 0, 0, 120, 80)).toBe("M 18 40 L 100 20 L 104 54 L 18 54 Z");
  });

  it("groups nodes into horizontal mobile stages by x anchor gap", () => {
    const stages = groupStages([node("c", 260, 0), node("b", 40, 80), node("a", 0, 0)]);
    expect(stages.map((s) => s.map((n) => n.id))).toEqual([["a", "b"], ["c"]]);
  });

  it("distributes mobile anchors across the configured span", () => {
    expect(mAnchor(0, 1)).toBe(M_ANCHOR_SINGLE);
    expect(mAnchor(0, 3)).toBe(M_ANCHOR_BASE);
    expect(mAnchor(2, 3)).toBe(M_ANCHOR_BASE + M_ANCHOR_SPAN);
  });
});
