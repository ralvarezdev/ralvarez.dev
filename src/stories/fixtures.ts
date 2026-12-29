import type { ProjectEntry } from "../lib/projects";
import type { SceneIdentity, SceneProject } from "../lib/scenes/types";

export const sceneIdentity: SceneIdentity = {
  name: "Example Name",
  title: "Example title",
  location: "Example City, Example Country",
  role: "Example role",
};

/** Generic scene projects: never the site's real content. */
export const sceneProjects: SceneProject[] = [
  {
    name: "Example project",
    summary: "A short summary of what the project does.",
    stack: ["TypeScript", "Go"],
    github: "https://github.com/example/example-project",
  },
  {
    name: "Second example",
    summary: "Another short summary.",
    stack: ["Rust"],
    demo: "https://example.com/demo",
  },
];

export const projectSummary = "2 projects · 1 active";

/** Generic writing entries, structurally what the writing views read. */
export const writingPosts = [
  {
    id: "example-post",
    data: {
      title: "Example post",
      description: "A short description of the post.",
      date: new Date("2026-01-02"),
      minutes: 4,
      tags: ["astro", "testing"],
    },
  },
  {
    id: "second-post",
    data: {
      title: "Second post",
      description: "Another description.",
      date: new Date("2025-12-01"),
      minutes: 2,
      tags: [],
    },
  },
];

export const postToc = [
  { slug: "the-problem", text: "The problem" },
  { slug: "the-approach", text: "The approach" },
  { slug: "what-i-learned", text: "What I learned" },
];

/** Generic nav pages, shaped like getNavRoutes(). */
export const navPages = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/now", label: "now" },
  { href: "/about", label: "about" },
];

/** Generic collection entries, typed against the real ProjectEntry shape. */
export const projectEntries: ProjectEntry[] = [
  {
    id: "example-project",
    data: {
      name: "Example project",
      lang: "TypeScript",
      summary: "A short summary of what the project does.",
      status: "active",
      category: "tooling",
      tags: ["typescript", "cli"],
      updated: new Date("2026-01-02"),
      github: "https://github.com/example/example-project",
      source: "public",
      pinned: true,
      public: true,
      draft: false,
    },
  },
  {
    id: "second-example",
    data: {
      name: "Second example",
      lang: "Go",
      summary: "Another short summary.",
      status: "wip",
      category: "platform",
      tags: ["go", "nats"],
      updated: new Date("2025-12-14"),
      github: "https://github.com/example/second-example",
      demo: "https://example.com/demo",
      source: "public",
      pinned: false,
      public: true,
      draft: false,
    },
  },
];
