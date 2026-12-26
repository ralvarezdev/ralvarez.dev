import { sceneIdentity, sceneProjects } from "../../stories/fixtures";
import BusScene from "./BusScene.astro";

export default {
  title: "Scenes/BusScene",
  component: BusScene,
  parameters: { layout: "fullscreen" },
  args: { identity: sceneIdentity, projects: sceneProjects },
};

export const Default = {};
export const WithoutAbout = { args: { about: false } };
