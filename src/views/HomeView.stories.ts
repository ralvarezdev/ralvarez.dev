import { projectSummary, sceneProjects } from "../stories/fixtures";
import HomeView from "./HomeView.astro";

export default {
  title: "Views/Home",
  component: HomeView,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: { projects: sceneProjects, summary: projectSummary },
};
