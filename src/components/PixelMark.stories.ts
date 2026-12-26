import PixelMark from "./PixelMark.astro";

export default {
  title: "Kit/PixelMark",
  component: PixelMark,
  args: {
    rows: ["#####.", "...#..", "...#..", "...#..", "...#.."],
    label: "Example pixel mark",
    size: "96px",
  },
};

export const Default = {};
export const Hidden = { args: { label: undefined } };
