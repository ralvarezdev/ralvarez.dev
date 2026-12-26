import { projectEntries } from "../stories/fixtures";
import CaseStudy from "./CaseStudy.astro";

export default {
  title: "Kit/CaseStudy",
  component: CaseStudy,
  parameters: { layout: "fullscreen" },
  args: {
    project: projectEntries[0],
    slots: {
      default: "<h2>The problem</h2><p>Example body copy for the case study.</p>",
      figure: "<p>Figure slot</p>",
    },
  },
};

export const Default = {};
export const WithoutFigure = { args: { slots: { default: "<p>Example body copy.</p>" } } };
