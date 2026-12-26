import { projectEntries } from "../stories/fixtures";
import ProjectGrid from "./ProjectGrid.astro";

export default {
  title: "Kit/ProjectGrid",
  component: ProjectGrid,
  args: { projects: projectEntries },
};

export const Default = {};
export const Single = { args: { projects: [projectEntries[0]] } };
