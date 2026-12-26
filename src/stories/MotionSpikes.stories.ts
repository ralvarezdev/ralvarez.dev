import MotionSpike from "../lab/storybook/MotionSpike.astro";

export default {
  title: "Spikes/Motion",
  component: MotionSpike,
  parameters: { layout: "fullscreen" },
  args: { mode: "waapi" },
};

export const NativeCssWaapi = { args: { mode: "waapi" } };
export const ScrollDrivenDepth = { args: { mode: "scroll" } };
export const TopLayerDialogAndPopover = { args: { mode: "toplayer" } };
export const LibraryBenchmarkMatrix = { args: { mode: "matrix" } };
