import { projectSummary, sceneProjects } from "../../stories/fixtures";
import SystemsShowcase from "./SystemsShowcase.astro";

export default {
  title: "Landing/SystemsShowcase",
  component: SystemsShowcase,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: { projects: sceneProjects, summary: projectSummary },
};
