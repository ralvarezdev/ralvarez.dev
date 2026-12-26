import { diagrams } from "../lib/diagrams";
import FlowDiagram from "./FlowDiagram.astro";

export default {
  title: "Kit/FlowDiagram",
  component: FlowDiagram,
  args: { ...diagrams.ralvaskills, id: "example" },
};

export const Default = {};
