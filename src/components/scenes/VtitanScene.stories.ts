import { sceneIdentity, sceneProjects } from "../../stories/fixtures";
import VtitanScene from "./VtitanScene.astro";

export default {
  title: "Scenes/VtitanScene",
  component: VtitanScene,
  parameters: { layout: "fullscreen" },
  args: { identity: sceneIdentity, projects: sceneProjects },
};

export const Default = {};
