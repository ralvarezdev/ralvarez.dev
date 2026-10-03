/**
 * What `play` can run. Names and one-line descriptions only; the code that runs
 * each one is in play.ts, loaded when one is chosen. Kept free of imports so
 * the command layer can use it under `node --experimental-strip-types`.
 */

export type PlayKind = 'transition' | 'overlay' | 'scene';

export interface PlayEntry {
  name: string;
  kind: PlayKind;
  blurb: string;
}

export const PLAYABLES: readonly PlayEntry[] = [
  { name: 'wipe', kind: 'transition', blurb: 'the scan wipe between pages, on this page' },
  { name: 'tear', kind: 'transition', blurb: 'the glitch cut between pages' },
  { name: 'fade', kind: 'transition', blurb: 'the plain crossfade' },
  { name: 'circle', kind: 'transition', blurb: 'the palette change growing from a point' },
  { name: 'reveal', kind: 'transition', blurb: 'the scan reveal of the sections, again' },
  { name: 'boot', kind: 'overlay', blurb: 'the boot sequence (any key skips)' },
  { name: 'name', kind: 'scene', blurb: 'the name decoding and locking in' },
  { name: 'intro', kind: 'scene', blurb: 'the opening of the tmux session' },
  { name: 'lidar', kind: 'scene', blurb: 'the lidar scene from the home' },
  { name: 'bus', kind: 'scene', blurb: 'the architecture on a message bus' },
  { name: 'tmux', kind: 'scene', blurb: 'the whole tmux session, with its own command line' },
];

export const PLAYABLE_NAMES: readonly string[] = PLAYABLES.map((p) => p.name);
