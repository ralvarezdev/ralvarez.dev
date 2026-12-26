import { sceneIdentity } from "../../stories/fixtures";
import LandingHero from "./LandingHero.astro";

export default {
  title: "Landing/LandingHero",
  component: LandingHero,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: { identity: sceneIdentity },
};
