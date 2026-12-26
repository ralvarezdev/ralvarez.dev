import TerminalBlock from "./TerminalBlock.astro";

export default {
  title: "Kit/HUD/TerminalBlock",
  component: TerminalBlock,
  args: { cmd: "pnpm test", slots: { default: "<pre>12 tests passed</pre>" } },
};

export const Default = {};
export const Divider = { args: { divider: true } };
export const Figure = {
  args: { cmd: "tree src", figure: true, slots: { default: "<pre>src/\n  components/\n  lib/</pre>" } },
};
