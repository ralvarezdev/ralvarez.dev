import { projectEntries } from "../stories/fixtures";
import NowView from "./NowView.astro";

export default {
  title: "Views/Now",
  component: NowView,
  parameters: { layout: "fullscreen" },
  args: { projects: projectEntries },
};

export const Default = {};
