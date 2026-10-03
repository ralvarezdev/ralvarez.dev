/**
 * The words this scene says that are not in the `identity` / `projects`
 * props. Every line is lifted from docs/profile.md (Bio, Achievements, Skills,
 * Uses); nothing is invented and nothing about the employer, the thesis or
 * unlinked socials appears. If profile.md changes, change it here.
 *
 * Pure data and pure functions: no DOM.
 */

import type { SceneIdentity, SceneProject } from '../types';
import { projectTag } from './commands';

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

const CARES = 'distributed systems · clean architecture · developer tooling';
const LED = 'robotics teams · ORC 2025 · WRO 2025 · WRO 2026';

/** Short skill rows from profile.md § Skills, plus the daily setup from § Uses. */
const STACK: ProfileRow[] = [
  { key: 'langs', value: 'Go · Python · JavaScript · C++' },
  { key: 'backend', value: 'Gin · SQLc · gRPC · NATS · PostgreSQL · Redis' },
  { key: 'tooling', value: 'Taskfile · Mise · Docker · UV · GitHub CI/CD' },
  { key: 'setup', value: 'Fedora · Zed · zsh' },
];

/** The typed intro in pane 0, built from the props plus the constants above. */
export function introScript(identity: SceneIdentity, projects: readonly SceneProject[]): ScriptBlock[] {
  return [
    { command: 'whoami', tagline: identity.title },
    {
      command: 'cat focus',
      rows: [
        { key: 'role', value: identity.role },
        { key: 'base', value: identity.location },
        { key: 'cares', value: CARES },
        { key: 'led', value: LED },
      ],
    },
    { command: 'cat stack', rows: STACK },
    {
      command: 'ls projects/',
      rows: projects.map((p) => ({ key: p.name, value: projectTag(p) })),
    },
  ];
}

/** Paragraphs for the `about` command. No employer, no thesis. */
export function aboutParagraphs(identity: SceneIdentity): string[] {
  return [
    `${identity.title}. Based in ${identity.location}, working as a ${identity.role}.`,
    'Recently graduated from Universidad Rafael Urdaneta. Cares about distributed systems, clean architecture and developer tooling.',
    'Has led teams to national robotics competitions (ORC 2025, WRO 2025, WRO 2026), designing the architecture, programming the robots and training their models.',
  ];
}
