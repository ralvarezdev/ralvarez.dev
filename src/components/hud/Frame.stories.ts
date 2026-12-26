import Frame from "./Frame.astro";

export default {
  title: "Kit/HUD/Frame",
  component: Frame,
  args: { slots: { default: "<p>Framed content</p>" } },
};

export const Default = {};
export const Live = { args: { live: true } };
export const Notch = { args: { notch: true } };
export const AsArticle = { args: { as: "article" } };
