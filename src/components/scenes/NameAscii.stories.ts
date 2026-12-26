import { sceneIdentity } from "../../stories/fixtures";
import NameAscii from "./NameAscii.astro";

export default {
  title: "Scenes/NameAscii",
  component: NameAscii,
  args: { identity: sceneIdentity },
};

export const Default = {};
export const Compact = { args: { compact: true } };
export const WithoutRole = { args: { role: false } };
