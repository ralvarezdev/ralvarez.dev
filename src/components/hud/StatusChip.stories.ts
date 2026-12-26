import StatusChip from "./StatusChip.astro";

export default {
  title: "Kit/HUD/StatusChip",
  component: StatusChip,
};

export const Active = { args: { status: "active" } };
export const WorkInProgress = { args: { status: "wip" } };
export const Archived = { args: { status: "archived" } };
export const TextVariant = { args: { status: "active", variant: "text" } };
