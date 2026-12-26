import Masthead from "./Masthead.astro";

export default {
  title: "Kit/Masthead",
  component: Masthead,
  parameters: { layout: "fullscreen" },
};

export const Default = {};
export const Workspace = { args: { workspace: true } };
