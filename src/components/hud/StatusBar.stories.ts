import StatusBar from "./StatusBar.astro";

export default {
  title: "Kit/HUD/StatusBar",
  component: StatusBar,
  parameters: { layout: "fullscreen" },
};

export const Default = {};
export const WithFacts = {
  args: { slots: { default: "<span>3 projects · 2 active</span>" } },
};
export const NotFound = { args: { label: "404" } };
