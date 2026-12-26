import ThemePicker from "./ThemePicker.astro";

export default {
  title: "Kit/ThemePicker",
  component: ThemePicker,
};

export const Default = {};
export const Compact = { args: { compact: true } };
export const OpensUp = { args: { up: true } };
