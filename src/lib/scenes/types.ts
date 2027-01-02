/**
 * The data every hero scene receives. Scenes are presentational: the page reads
 * the content collection and passes plain objects in, so a scene never imports
 * `astro:content` and can be reused on any route or in a test.
 *
 * Only public work goes in `projects`. Automation Labs work must never be
 * passed to a scene; see docs/designs/2026-09-30-profile.md.
 */

export interface SceneIdentity {
  name: string;
  title: string;
  location: string;
  role: string;
}

export interface SceneProject {
  /** The collection id, for scenes that link to the project's own page. */
  slug?: string;
  name: string;
  summary: string;
  /** Short stack labels, shown as chips. */
  stack: string[];
  github?: string;
  demo?: string;
  cli?: string;
  lang?: string;
  status?: string;
  focus?: string;
  category?: string;
  source?: "public" | "private";
}

export interface SceneProps {
  identity: SceneIdentity;
  projects: SceneProject[];
}
