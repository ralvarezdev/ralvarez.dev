import { projectSummary } from "../../stories/fixtures";
import IdentityRibbon from "./IdentityRibbon.astro";

export default {
  title: "Landing/IdentityRibbon",
  component: IdentityRibbon,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: { summary: projectSummary },
};
