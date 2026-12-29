import BrandMark from "./BrandMark.astro";

export default {
  title: "Kit/HUD/BrandMark",
  component: BrandMark,
};

export const Accent = {};
export const Foreground = { args: { tone: "fg" } };
export const Muted = { args: { tone: "muted" } };
export const Mono = { args: { tone: "mono" } };
export const Large = { args: { size: 64 } };
