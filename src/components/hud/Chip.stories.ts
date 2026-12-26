import Chip from "./Chip.astro";

export default {
  title: "Kit/HUD/Chip",
  component: Chip,
};

export const Default = {
  args: { slots: { default: "Tag" } },
};

export const Ok = {
  args: { tone: "ok", slots: { default: "Active" } },
};

export const Warn = {
  args: { tone: "warn", slots: { default: "Draft" } },
};

export const Dim = {
  args: { tone: "dim", slots: { default: "Archived" } },
};
