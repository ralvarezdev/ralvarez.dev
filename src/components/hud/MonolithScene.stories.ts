import MonolithScene from "./MonolithScene.astro";

export default {
  title: "Kit/HUD/MonolithScene",
  component: MonolithScene,
};

export const Default = {};
export const WithLabel = { args: { label: "ralvarez.dev" } };
export const Large = { args: { size: "240px", label: "ralvarez.dev" } };
