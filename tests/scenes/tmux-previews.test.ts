import { describe, expect, it } from "vitest";
import { drawProjectPreview, FIGURE_META, isFigureMode } from "../../src/lib/scenes/tmux/previews";
import { createGrid, gridToText } from "../../src/lib/scenes/tmux/solid3d";

describe("tmux project previews", () => {
  it("labels every mode as illustrative", () => {
    for (const [mode, meta] of Object.entries(FIGURE_META)) {
      expect(meta.caption.toLowerCase(), mode).toContain("illustrative");
      expect(meta.legend.length, mode).toBeGreaterThanOrEqual(3);
    }
  });

  it("recognizes valid figure modes", () => {
    expect(isFigureMode("hex")).toBe(true);
    expect(isFigureMode("ralvaskills")).toBe(true);
    expect(isFigureMode("vtitan")).toBe(true);
    expect(isFigureMode("klevor")).toBe(true);
    expect(isFigureMode("nope")).toBe(false);
    expect(isFigureMode(null)).toBe(false);
  });

  for (const mode of ["ralvaskills", "vtitan", "klevor"] as const) {
    it(`draws deterministic, advancing frames for ${mode}`, () => {
      const g0 = createGrid(52, 22, 6, 11);
      const g0Repeat = createGrid(52, 22, 6, 11);
      const g1 = createGrid(52, 22, 6, 11);

      const s0 = drawProjectPreview(g0, mode, 0);
      const s0Repeat = drawProjectPreview(g0Repeat, mode, 0);
      const s1 = drawProjectPreview(g1, mode, 2.5);

      expect(s0).toBeTruthy();
      expect(s0).toBe(s0Repeat);
      expect(gridToText(g0)).toBe(gridToText(g0Repeat));
      expect(gridToText(g0).trim().length).toBeGreaterThan(20);
      expect(gridToText(g1)).not.toBe(gridToText(g0));
      expect(s1).toBeTruthy();
    });
  }
});
