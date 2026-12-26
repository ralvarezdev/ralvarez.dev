import WritingLayout from "./WritingLayout.astro";

export default {
  title: "Kit/WritingLayout",
  component: WritingLayout,
  parameters: { layout: "fullscreen" },
  args: {
    title: "writing",
    rail: true,
    slots: {
      sidebar: "<p>Sidebar content.</p>",
      default: "<h1>Post title</h1><p>Article body.</p>",
    },
  },
};

export const Default = {};
export const WithoutRail = { args: { rail: false } };
