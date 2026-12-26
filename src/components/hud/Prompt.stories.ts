import Prompt from "./Prompt.astro";

export default {
  title: "Kit/HUD/Prompt",
  component: Prompt,
};

export const WithCommand = {
  args: { slots: { default: "ls -la" } },
};
export const Cursor = { args: { flush: true } };
