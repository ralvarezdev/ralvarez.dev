import { sceneProjects } from "../stories/fixtures";
import PlayView from "./PlayView.astro";

export default {
  title: "Views/Play",
  component: PlayView,
  parameters: { layout: "fullscreen" },
  args: { projects: sceneProjects },
  argTypes: {
    scene: { control: "select", options: ["bus", "lidar", "name", "tmux"] },
  },
};

export const Bus = { args: { scene: "bus" } };
export const Lidar = { args: { scene: "lidar" } };
export const Name = { args: { scene: "name" } };
export const Tmux = { args: { scene: "tmux" } };
