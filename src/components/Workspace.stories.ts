import Workspace from "./Workspace.astro";

export default {
  title: "Kit/Workspace",
  component: Workspace,
  parameters: { layout: "fullscreen" },
  args: { slots: { default: "<p>Page content inside the workspace.</p>" } },
};

export const Default = {};
