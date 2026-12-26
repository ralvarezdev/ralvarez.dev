import { navPages } from "../stories/fixtures";
import NotFoundView from "./NotFoundView.astro";

export default {
  title: "Views/NotFound",
  component: NotFoundView,
  parameters: { layout: "fullscreen" },
  args: { pages: navPages },
};

export const Default = {};
