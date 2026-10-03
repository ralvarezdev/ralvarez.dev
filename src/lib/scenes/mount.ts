/**
 * What every scene shares at its edge: the handle it returns, the lookup it
 * uses for its required parts, and the loop that mounts it into a page.
 */

/** Every scene's mount function returns one of these. */
export interface SceneHandle {
  destroy(): void;
}

/**
 * A part a scene cannot work without. Fails loudly with the scene's name, so a
 * template that lost a `data-*` hook is found at mount, not as a blank canvas.
 */
export function requireEl<T extends Element>(root: ParentNode, selector: string, scene: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`${scene}: root has no ${selector}`);
  return el;
}

/** Mounts a scene into every `[data-fx-scene="<id>"]` on the page. */
export function mountScenes(id: string, mount: (root: HTMLElement) => SceneHandle): SceneHandle[] {
  return [...document.querySelectorAll<HTMLElement>(`[data-fx-scene="${id}"]`)].map(mount);
}
