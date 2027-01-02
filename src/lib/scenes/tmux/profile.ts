/**
 * The words this scene says that are not in the `identity` / `projects`
 * props. Copy comes from lib/site.ts, which mirrors docs/designs/2026-09-30-profile.md; nothing is
 * invented and nothing about the employer or unlinked socials appears.
 *
 * Pure data and pure functions: no DOM.
 */

import { cares, competitions, education, identity as site, skills } from "../../site";
import type { SceneIdentity, SceneProject } from "../types";
import { projectTag } from "./commands";

/** A `key  value` row in a terminal block. */
export interface ProfileRow {
  key: string;
  value: string;
}

/** One typed block: a shell command and what it prints. */
export interface ScriptBlock {
  command: string;
  /** Printed in the large "tag" style instead of rows. */
  tagline?: string;
  rows?: ProfileRow[];
}

const CARES = cares.join(" · ");
const LED = ["robotics teams", ...competitions.map((c) => c.event)].join(" · ");

const STACK: ProfileRow[] = [
  { key: "langs", value: site.coding.join(" · ") },
  { key: "backend", value: skills.backend.join(" · ") },
  { key: "tooling", value: skills.tooling.join(" · ") },
  { key: "setup", value: skills.setup.join(" · ") },
];

/** The typed intro in pane 0, built from the props plus the constants above. */
export function introScript(
  identity: SceneIdentity,
  projects: readonly SceneProject[],
  embedded = false,
): ScriptBlock[] {
  // Inside the workspace the home says the role once. The rest has its own file
  // (about), and the projects are the list in pane 2.
  if (embedded) {
    return [
      { command: "whoami", tagline: identity.title },
      { command: "cat focus", rows: [{ key: "role", value: identity.role }] },
    ];
  }
  return [
    { command: "whoami", tagline: identity.title },
    {
      command: "cat focus",
      rows: [
        { key: "role", value: identity.role },
        { key: "base", value: identity.location },
        { key: "cares", value: CARES },
        { key: "led", value: LED },
      ],
    },
    { command: "cat stack", rows: STACK },
    {
      command: "ls projects/",
      rows: projects.map((p) => ({ key: p.name, value: projectTag(p) })),
    },
  ];
}

/** Paragraphs for the `about` command. No employer. */
export function aboutParagraphs(identity: SceneIdentity): string[] {
  return [
    `${identity.title}. Based in ${identity.location}, working as a ${identity.role}.`,
    `${education.degree} from ${education.school}, ${education.honours}. Cares about ${cares.join(", ")}.`,
    `Has led teams to national robotics competitions (${competitions.map((c) => c.event).join(", ")}), designing the architecture, programming the robots and training their models.`,
  ];
}
