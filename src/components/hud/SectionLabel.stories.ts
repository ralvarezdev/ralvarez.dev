import SectionLabel from "./SectionLabel.astro";

export default {
  title: "Kit/HUD/SectionLabel",
  component: SectionLabel,
  args: { slots: { default: "WORK" } },
};

export const Default = {};
export const Numbered = { args: { n: "01" } };
export const AsHeading = { args: { as: "h2", n: "02" } };
export const Revealed = { args: { reveal: true } };
