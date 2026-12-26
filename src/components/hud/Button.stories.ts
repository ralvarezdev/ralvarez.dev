import Button from "./Button.astro";

export default {
  title: "Kit/HUD/Button",
  component: Button,
};

export const Primary = { args: { slots: { default: "Primary action" } } };
export const Alt = { args: { variant: "alt", slots: { default: "Secondary action" } } };
export const AsLink = { args: { href: "#", slots: { default: "Link action" } } };
export const Submit = {
  args: { type: "submit", slots: { default: "Submit" } },
};
