import Section from "./Section.astro";

export default {
  title: "Kit/HUD/Section",
  component: Section,
  args: { n: "01", label: "WORK", slots: { default: "<p>Section content.</p>" } },
};

export const Default = {};
export const WithLink = {
  args: { href: "#", linkLabel: "All projects" },
};
