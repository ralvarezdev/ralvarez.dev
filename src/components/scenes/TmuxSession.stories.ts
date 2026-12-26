import { sceneIdentity, sceneProjects } from "../../stories/fixtures";
import TmuxSession from "./TmuxSession.astro";

export default {
  title: "Scenes/TmuxSession",
  component: TmuxSession,
  parameters: { layout: "fullscreen" },
  args: { identity: sceneIdentity, projects: sceneProjects },
};

export const Default = {};
export const Embedded = { args: { embedded: true } };
