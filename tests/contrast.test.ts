import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, luminance, mixHex, parseColophonPalettes, SRGB_THRESHOLD } from "../src/lib/contrast";

describe("contrast helper", () => {
  it("uses the WCAG 2.1 sRGB linearization threshold", () => {
    expect(SRGB_THRESHOLD).toBe(0.04045);
  });

  it("computes luminance for 3- and 6-digit hex identically", () => {
    expect(luminance("#000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1, 5);
    expect(luminance("#0af")).toBeCloseTo(luminance("#00aaff"), 6);
  });

  it("computes expected contrast ratios", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#111111", "#111111")).toBeCloseTo(1, 5);
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(contrast("#ffffff", "#000000"), 6);
  });

  it("mixes hex values in sRGB", () => {
    expect(mixHex("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(mixHex("#fff", "#000", 0)).toBe("#000000");
    expect(mixHex("#ff0000", "#0000ff", 1)).toBe("#ff0000");
  });

  it("parses palette blocks from tokens.css", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8");
    const palettes = parseColophonPalettes(css);
    expect(palettes).toHaveLength(10);
    const mono = palettes.find((p) => p.id === "monochrome");
    expect(mono).toBeDefined();
    expect(mono?.fgBg ?? 0).toBeGreaterThanOrEqual(4.5);
    expect(mono?.swatches.length).toBeGreaterThanOrEqual(5);
  });
});
