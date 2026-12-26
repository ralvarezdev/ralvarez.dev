import Readout from "./Readout.astro";

export default {
  title: "Kit/HUD/Readout",
  component: Readout,
};

export const Default = {
  args: {
    items: [
      { key: "status", value: "active" },
      { key: "stack", value: "TypeScript · Go" },
      { key: "updated", value: "2026-01-02" },
    ],
  },
};

export const WithLink = {
  args: {
    items: [
      { key: "repo", value: "example/example-project", href: "https://github.com/example/example-project" },
      { key: "site", value: "example.com", href: "https://example.com" },
    ],
  },
};
