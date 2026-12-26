import { sceneIdentity } from "../../stories/fixtures";
import NameSignal from "./NameSignal.astro";

export default {
  title: "Scenes/NameSignal",
  component: NameSignal,
  args: { identity: sceneIdentity },
};

export const Default = {};
export const Compact = { args: { compact: true } };
