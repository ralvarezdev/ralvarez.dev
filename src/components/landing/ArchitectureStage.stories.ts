import { sceneProjects } from "../../stories/fixtures";
import ArchitectureStage from "./ArchitectureStage.astro";

export default {
  title: "Landing/ArchitectureStage",
  component: ArchitectureStage,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: { projects: sceneProjects },
};
