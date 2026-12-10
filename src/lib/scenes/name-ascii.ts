/**
 * The name on its own: it decodes left to right, locks in, and a highlight
 * keeps sweeping across it. The same animation as pane 0 of the tmux scene,
 * without the shell under it, so it can be shown full size by itself.
 */

import { createLoop } from "../fx";
import { requireEl, type SceneHandle } from "./mount";
import { nameArt } from "./tmux/glyphs";
import { createIntro } from "./tmux/intro";
import type { SceneProps } from "./types";

export type NameScene = SceneHandle;

export function mountName(root: HTMLElement, props: Pick<SceneProps, "identity">): NameScene {
  const q = <T extends HTMLElement>(sel: string): T => requireEl<T>(root, sel, "name scene");
  const intro = createIntro({
    art: nameArt(props.identity.name),
    artEl: q("[data-name-art]"),
    sweepEl: q("[data-name-sweep]"),
    scriptEl: q("[data-name-script]"),
    script: [],
    hint: "",
  });
  const loop = createLoop({
    host: root,
    maxFps: 30,
    restTime: intro.decodedAt + 1,
    waitForFonts: true,
    render: (t, info) => intro.apply(t, info.still),
  });
  loop.start();
  return { destroy: () => loop.destroy() };
}
