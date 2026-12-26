import { projectEntries } from "../stories/fixtures";
import ProjectsIndexView from "./ProjectsIndexView.astro";

export default {
  title: "Views/ProjectsIndex",
  component: ProjectsIndexView,
  parameters: { layout: "fullscreen" },
  args: { projects: projectEntries },
};

export const Default = {};
