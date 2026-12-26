import { projectEntries } from "../stories/fixtures";
import IdeLayout from "./IdeLayout.astro";

export default {
  title: "Kit/IdeLayout",
  component: IdeLayout,
  parameters: { layout: "fullscreen" },
  args: {
    projects: projectEntries,
    title: "projects",
    slots: { default: "<p>Editor pane content.</p>" },
  },
};

export const Default = {};
