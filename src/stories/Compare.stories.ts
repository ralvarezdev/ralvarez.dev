import CompareFrame from "../lab/storybook/CompareFrame.astro";

export default {
  title: "Compare",
  component: CompareFrame,
  parameters: { layout: "fullscreen" },
  args: {
    title: "Home",
    mockupSrc: "/mockups/claude-design/2026-10-07/assets/canvas/Main.dc.html",
    liveSrc: "/iframe.html?id=views-home--default&viewMode=story",
    note: "Layout reference only; copy comes from docs/designs/2026-09-30-profile.md.",
  },
};

export const Home = {
  args: {
    title: "Home (Main canvas vs HomeView)",
    mockupSrc: "/mockups/claude-design/2026-10-07/assets/canvas/Main.dc.html",
    liveSrc: "/iframe.html?id=views-home--default&viewMode=story",
  },
};

export const Projects = {
  args: {
    title: "Projects (x5 vs ProjectsIndexView)",
    mockupSrc: "/mockups/ui-proposals/2026-05-24/x5.html",
    liveSrc: "/iframe.html?id=views-projectsindex--default&viewMode=story",
  },
};

export const About = {
  args: {
    title: "About (x1 vs AboutView)",
    mockupSrc: "/mockups/ui-proposals/2026-05-24/x1.html",
    liveSrc: "/iframe.html?id=views-about--default&viewMode=story",
  },
};

export const Now = {
  args: {
    title: "Now (x9 vs NowView)",
    mockupSrc: "/mockups/ui-proposals/2026-05-24/x9.html",
    liveSrc: "/iframe.html?id=views-now--default&viewMode=story",
  },
};

export const Thesis = {
  args: {
    title: "Thesis (Thesis canvas vs ThesisView)",
    mockupSrc: "/mockups/claude-design/2026-10-07/assets/canvas/Thesis.dc.html",
    liveSrc: "/iframe.html?id=views-thesis--default&viewMode=story",
  },
};
