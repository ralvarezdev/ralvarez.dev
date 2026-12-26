import PageChrome from "./PageChrome.astro";

export default {
  title: "Layouts/PageChrome",
  component: PageChrome,
  parameters: { layout: "fullscreen" },
  args: {
    slots: { default: '<main id="main"><p>Page content.</p></main>' },
  },
};

export const Default = {};
export const Bare = { args: { bare: true } };
