import HexMark from "./HexMark.astro";

export default {
  title: "Kit/HUD/HexMark",
  component: HexMark,
};

export const Accent = {};
export const Foreground = { args: { tone: "fg" } };
export const Muted = { args: { tone: "muted" } };
export const Large = { args: { size: 64 } };
