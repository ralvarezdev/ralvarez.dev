/**
 * Site identity and links.
 *
 * Mirrors docs/designs/2026-09-30-profile.md, which is the source of truth. If these two drift,
 * the profile wins — update it first.
 */

import type { SceneIdentity } from "./scenes/types";

export const identity = {
  name: "Ramón Álvarez",
  title: "Computer engineer building future solutions",
  location: "Maracaibo, Venezuela",
  nationality: "Spanish",
  role: "Backend Engineer",
  company: "Automation Labs",
  // Employment is remote and current. Never describe the work itself: see docs/designs/2026-09-30-profile.md
  // and `task confidential:check`, which fails on a mention that is not approved.
  languages: ["Spanish", "English"],
  coding: ["Go", "Python", "TypeScript", "JavaScript", "Kotlin", "C++"],
  /** Rust is limited per profile.md — excluded from language listings. */
  bio: {
    en: [
      "I'm Ramón Álvarez, a computer engineer from Maracaibo, Venezuela, building future solutions.",
      "I graduated in Computer Engineering from Universidad Rafael Urdaneta, Cum Laude, and work remotely as a Backend Engineer at Automation Labs, where we build AI solutions for industry.",
      "I care about distributed systems, clean architecture and developer tooling, and I've led teams to national robotics competitions, designing the architecture, programming the robots and training their models.",
    ],
    es: [
      "Soy Ramón Álvarez, ingeniero en computación de Maracaibo, Venezuela, construyendo soluciones del futuro.",
      "Me gradué de Ingeniero en Computación en la Universidad Rafael Urdaneta, Cum Laude, y trabajo de forma remota como Backend Engineer en Automation Labs, donde desarrollamos soluciones de IA para la industria.",
      "Me interesan los sistemas distribuidos, la arquitectura limpia y las herramientas para desarrolladores, y he liderado equipos hasta competencias nacionales de robótica, diseñando la arquitectura, programando los robots y entrenando sus modelos.",
    ],
  },
} as const;

/** The identity slice scenes receive; scenes never import this module's data directly. */
export const sceneIdentity: SceneIdentity = {
  name: identity.name,
  title: identity.title,
  location: identity.location,
  role: identity.role,
};

/** What the work is about, in the order profile.md lists it. */
export const cares = ["distributed systems", "clean architecture", "developer tooling"] as const;

/** Degree issued on 2026-12-05 (confirmed by owner on 2026-12-09); Cum Laude. */
export const education = {
  school: "Universidad Rafael Urdaneta",
  degree: "Ingeniero en Computación",
  years: "2022 – 2026",
  honours: "Cum Laude",
} as const;

/**
 * The thesis idea may be explained; its source code is not public, so there is
 * no link to give. See docs/designs/2026-09-30-profile.md § Education.
 */
export const thesis = {
  summary: "Distributed architecture with NATS for industrial telemetry.",
  style: "Hexagonal",
  inputs: ["OPC UA", "Modbus", "MQTT"],
  outputs: ["MCP", "REST", "gRPC"],
} as const;

/** Team lead and main programmer in all three. All three qualified for nationals, did not win. */
export const competitions = [
  { event: "ORC 2025", team: "Lightning Bolt", entry: "line followers" },
  { event: "WRO 2025", team: "Steel Bot", entry: "robot Klevor" },
  { event: "WRO 2026", team: "Voltimor", entry: "robot vTitan" },
] as const;

/** Short skill rows from profile.md § Skills, plus the daily setup from § Uses. */
export const skills = {
  backend: ["Gin", "SQLc", "gRPC", "NATS", "PostgreSQL", "Redis"],
  tooling: ["Taskfile", "Mise", "Docker", "UV", "GitHub CI/CD"],
  setup: ["Fedora", "Zed", "zsh"],
} as const;

export const skillGroups = [
  {
    id: "languages",
    label: "Languages",
    items: ["Go", "Python", "TypeScript", "JavaScript", "Kotlin", "C++"],
  },
  {
    id: "backend",
    label: "Backend & protocols",
    items: [
      "Gin",
      "SQLc",
      "Goose",
      "gRPC",
      "ConnectRPC",
      "Protobuf",
      "REST APIs",
      "Cobra",
      "BubbleTea",
      "Passkeys / WebAuthn",
      "Web Push",
    ],
  },
  {
    id: "data",
    label: "Messaging & data",
    items: ["NATS", "PostgreSQL", "Redis", "SQLite"],
  },
  {
    id: "ai",
    label: "AI & agents",
    items: ["MCP SDKs", "Google ADK", "DeepSeek model integrations", "RAG", "AI agents", "AI skills", "YOLO"],
  },
  {
    id: "frontend",
    label: "Frontend & 3D",
    items: [
      "React",
      "Astro",
      "Vite",
      "Tailwind CSS",
      "TanStack Query",
      "Zustand",
      "Radix UI",
      "Three.js",
      "React Three Fiber",
    ],
  },
  {
    id: "mobile-hardware",
    label: "Mobile & hardware",
    items: ["Android (Kotlin)", "Raspberry Pi 5", "Pi Zero 2 W", "Pi Pico 2 W", "Hailo NPU (26 TOPS)"],
  },
  {
    id: "tooling",
    label: "Tooling & DevOps",
    items: [
      "Taskfile",
      "Mise",
      "Docker",
      "Docker Compose",
      "UV",
      "Pixi",
      "GitHub CI/CD",
      "Cloudflare Tunnels",
      "Cloudflare R2",
      "Cloudflare Workers",
    ],
  },
] as const;

/** Light-hearted facts for the about page. Mirrors docs/designs/2026-09-30-profile.md § Facts. */
export const facts = [
  { key: "minecraft", value: "hosts Minecraft servers for friends, on my laptop, in Docker, with custom backups" },
  { key: "gaming", value: "plays on Linux through Heroic; Fallout, The Last of Us, Uncharted" },
  { key: "daily", value: "Fedora, GNOME, Zed, zsh" },
] as const;

/**
 * In memoriam. Wording is adapted from the owner's own memorial.md in the vtitan
 * repo. See docs/designs/2026-09-30-profile.md § In memoriam.
 */
export const memoriam = [
  {
    name: "Javier Pérez",
    href: "https://github.com/kaucrow",
    handle: "@kaucrow",
    years: "2005 – 2026",
    note: "my friend and classmate. Thank you for the years in the classroom and the countless hours debugging together. I carry your curiosity and your talent with me.",
  },
  {
    name: "Luna Margarita",
    years: "2014 – 2026",
    note: "almost twelve years part of our family. Thank you for your company, your nobility and all the love you gave without asking for anything back.",
  },
] as const;

/** Featured projects on the home, in order (profile.md § Projects). */
export const featuredProjects = ["ralvaskills", "vtitan", "klevor", "identity"] as const;

export const links = {
  github: "https://github.com/ralvarezdev",
  linkedin: "https://www.linkedin.com/in/ralvarezdev",
  email: "inquiries@ralvarez.dev",
} as const;

/** Landing section anchors and rail labels shared by WaypointRail and HomeView. */
export const LANDING_CHAPTERS = [
  { id: "hero", label: "signal" },
  { id: "systems", label: "systems" },
  { id: "architecture", label: "bus" },
  { id: "builds", label: "builds" },
  { id: "dossier", label: "dossier" },
  { id: "profile", label: "profile" },
] as const;

/** Route metadata. Nav renders from this. */
export const routes = {
  home: { href: "/", label: "home" },
  projects: { href: "/projects", label: "projects" },
  now: { href: "/now", label: "now" },
  about: { href: "/about", label: "about" },
  colophon: { href: "/colophon", label: "colophon" },
  thesis: { href: "/projects/uns-platform", label: "thesis" },
  robotics: { href: "/robotics", label: "robotics" },
  /** Below the projects in the explorer: a page of its own, not a block on /about. */
  memorial: { href: "/memorial", label: "memorial" },
  /**
   * The route exists and renders its empty state, so it is linked. The mockup's
   * four articles were never written and are not reproduced — see
   * mockups/ui-proposals/README.md. Remove this entry to unlist the section.
   */
  writing: { href: "/writing", label: "writing" },
} as const;
