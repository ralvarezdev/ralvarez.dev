import { projectEntries } from "../stories/fixtures";
import ProjectView from "./ProjectView.astro";

export default {
  title: "Views/Project",
  component: ProjectView,
  parameters: { layout: "fullscreen" },
  args: {
    project: projectEntries[0],
    projects: projectEntries,
    slots: { default: "<h2>The problem</h2><p>Example case study body.</p>" },
  },
};

export const Default = {};
