import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLAYABLES } from '../src/lib/console/catalog';

describe('the /play frames', () => {
  const pages = readdirSync(new URL('../src/pages/play/', import.meta.url))
    .filter((f) => f.endsWith('.astro'))
    .map((f) => f.replace(/\.astro$/, ''))
    .sort();
  const scenes = PLAYABLES.filter((p) => p.kind === 'scene')
    .map((p) => p.name)
    .sort();

  it('has one page for each scene the console can play, and no others', () => {
    expect(pages).toEqual(scenes);
  });
});
