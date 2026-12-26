import { sceneProjects } from "../../stories/fixtures";
import EngineeringDossier from "./EngineeringDossier.astro";

export default {
  title: "Landing/EngineeringDossier",
  component: EngineeringDossier,
  parameters: { layout: "fullscreen" },
};

export const Default = {};

export const WithProjects = {
  args: {
    projects: sceneProjects.map((p, i) => ({
      ...p,
      slug: `example-${i + 1}`,
      category: i === 0 ? "tooling" : "platform",
    })),
  },
};
