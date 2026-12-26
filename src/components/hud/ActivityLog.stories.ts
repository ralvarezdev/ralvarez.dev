import ActivityLog from "./ActivityLog.astro";

const rows = [
  {
    date: "2026-01-02",
    datetime: "2026-01-02",
    name: "Example project",
    note: "Shipped the first slice.",
    status: "active",
    kind: "release",
  },
  {
    date: "2025-12-14",
    datetime: "2025-12-14",
    name: "Second example",
    note: "Rewrote the parser.",
    status: "wip",
    kind: "refactor",
  },
  {
    date: "2025-11-03",
    datetime: "2025-11-03",
    name: "Third example",
    note: "Archived after the experiment.",
    status: "archived",
    kind: "note",
  },
];

export default {
  title: "Kit/HUD/ActivityLog",
  component: ActivityLog,
};

export const Note = { args: { rows } };
export const Status = { args: { rows, variant: "status" } };
export const Kind = { args: { rows, variant: "kind" } };
