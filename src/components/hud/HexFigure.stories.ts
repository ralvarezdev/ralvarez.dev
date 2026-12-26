import HexFigure from "./HexFigure.astro";

export default {
  title: "Kit/HUD/HexFigure",
  component: HexFigure,
};

export const Default = {};
export const WithLabel = { args: { label: "CORE" } };
export const Large = { args: { size: "420px", label: "ADAPTERS" } };
