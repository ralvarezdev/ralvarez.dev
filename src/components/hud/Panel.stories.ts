import Panel from "./Panel.astro";

export default {
  title: "Kit/HUD/Panel",
  component: Panel,
  args: {
    title: "STATUS",
    labelId: "status-h",
    slots: { default: "<p>Panel body content.</p>" },
  },
};

export const Default = {};
export const AsAside = { args: { as: "aside" } };
