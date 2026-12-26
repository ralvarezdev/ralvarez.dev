import { sceneIdentity, sceneProjects } from "../../stories/fixtures";
import LidarScene from "./LidarScene.astro";

export default {
  title: "Scenes/LidarScene",
  component: LidarScene,
  parameters: { layout: "fullscreen" },
  args: { identity: sceneIdentity, projects: sceneProjects },
};

export const Default = {};
export const WithoutCards = { args: { cards: false } };
export const Embedded = { args: { embedded: true } };
