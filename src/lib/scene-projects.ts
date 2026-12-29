import { getPublicProjects } from "./content";
import { sortFeatured, toSceneProject } from "./projects";
import type { SceneProject } from "./scenes/types";

/** The public projects, in the profile's featured order, as the plain objects a scene takes. */
export async function loadSceneProjects(): Promise<SceneProject[]> {
  const entries = await getPublicProjects();
  return sortFeatured(entries).map(toSceneProject);
}
