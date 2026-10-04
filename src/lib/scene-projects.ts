import { getPublicProjects } from './content';
import { sortFeatured, toSceneProject, type ProjectEntry } from './projects';
import type { SceneProject } from './scenes/types';

/** The public projects, in the profile's featured order, as the plain objects a scene takes. */
export async function loadSceneProjects(): Promise<SceneProject[]> {
  const entries = (await getPublicProjects()) as unknown as ProjectEntry[];
  return sortFeatured(entries).map(toSceneProject);
}
