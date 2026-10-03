/**
 * The name on its own: it decodes left to right, locks in, and a highlight
 * keeps sweeping across it. The same animation as pane 0 of the tmux scene,
 * without the shell under it, so it can be shown full size by itself.
 */

import { createLoop } from '../fx';
import { createIntro } from './tmux/intro';
import { nameArt } from './tmux/glyphs';
import type { SceneProps } from './types';

export interface NameScene {
  destroy(): void;
}

export function mountName(root: HTMLElement, props: Pick<SceneProps, 'identity'>): NameScene {
  const q = <T extends HTMLElement>(sel: string): T => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`name scene: missing ${sel}`);
    return el;
  };
  const intro = createIntro({
    art: nameArt(props.identity.name),
    artEl: q('[data-name-art]'),
    sweepEl: q('[data-name-sweep]'),
    scriptEl: q('[data-name-script]'),
    script: [],
    hint: '',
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
