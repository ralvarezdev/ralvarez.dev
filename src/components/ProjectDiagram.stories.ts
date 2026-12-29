import { PROJECT_DIAGRAMS } from "../lib/project-diagrams";
import ProjectDiagram from "./ProjectDiagram.astro";

export default {
  title: "Kit/ProjectDiagram",
  component: ProjectDiagram,
  parameters: { layout: "padded" },
};

export const Ralvaskills = { args: { id: "story-ralvaskills", spec: PROJECT_DIAGRAMS.ralvaskills } };
export const Ralvafi = { args: { id: "story-ralvafi", spec: PROJECT_DIAGRAMS.ralvafi } };
export const Ralvagym = { args: { id: "story-ralvagym", spec: PROJECT_DIAGRAMS.ralvagym } };
export const Ralvapass = { args: { id: "story-ralvapass", spec: PROJECT_DIAGRAMS.ralvapass } };
export const Ralvasend = { args: { id: "story-ralvasend", spec: PROJECT_DIAGRAMS.ralvasend } };
export const Ralvadocket = { args: { id: "story-ralvadocket", spec: PROJECT_DIAGRAMS.ralvadocket } };
export const Ralvabacklog = { args: { id: "story-ralvabacklog", spec: PROJECT_DIAGRAMS.ralvabacklog } };
export const WroFe2027 = { args: { id: "story-wro-fe-2027", spec: PROJECT_DIAGRAMS["wro-fe-2027"] } };
export const Vtitan = { args: { id: "story-vtitan", spec: PROJECT_DIAGRAMS.vtitan } };
export const Identity = { args: { id: "story-identity", spec: PROJECT_DIAGRAMS.identity } };
