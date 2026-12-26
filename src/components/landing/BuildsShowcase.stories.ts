import type { SceneProject } from "../../lib/scenes/types";
import BuildsShowcase from "./BuildsShowcase.astro";

const sampleBuilds: SceneProject[] = [
  {
    slug: "example-app",
    name: "example-app",
    lang: "Go, TypeScript",
    category: "app",
    source: "private",
    summary: "Self-hosted example application with REST, gRPC, and MCP surfaces.",
    stack: ["go", "postgresql", "react", "typescript", "mcp"],
    demo: "https://example.com",
  },
  {
    slug: "example-service",
    name: "example-service",
    lang: "Go",
    category: "platform",
    source: "private",
    summary: "Shared identity or delivery service backed by PostgreSQL and NATS.",
    stack: ["go", "connectrpc", "grpc", "nats"],
  },
  {
    slug: "example-cli",
    name: "example-cli",
    lang: "Go",
    category: "tooling",
    source: "private",
    summary: "Command-line utility and local MCP server for structured workflows.",
    stack: ["go", "cli", "cobra", "sqlite", "mcp"],
  },
  {
    slug: "example-3d",
    name: "example-3d",
    lang: "TypeScript",
    category: "robotics",
    source: "public",
    summary: "Interactive 3D browser study tool for robotics competition rules.",
    stack: ["typescript", "react", "threejs", "zustand"],
    github: "https://github.com/example/example-3d",
    demo: "https://example.com/3d",
  },
];

export default {
  title: "Landing/BuildsShowcase",
  component: BuildsShowcase,
  parameters: { layout: "fullscreen" },
};

export const Default = {
  args: {
    projects: sampleBuilds,
  },
};
