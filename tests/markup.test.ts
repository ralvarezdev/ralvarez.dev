import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The shape of the document outline, read from the components that write it.
 * A heading level is not a font size: a browser and a screen reader use it to
 * build the page's table of contents, and a level skipped on the way down
 * (h1 then h3) leaves a hole in it.
 */
const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');

describe('the project cards', () => {
  const grid = read('components/ProjectGrid.astro');

  it('title a card one level below the page, not two', () => {
    // The /projects page opens with an h1 (IdeLayout's screen-reader title), so a
    // card at h3 skipped h2 and axe reported heading-order on the page.
    expect(grid).toMatch(/<h2><a href=/);
    expect(grid).not.toMatch(/<h3>/);
  });

  it('keeps the card styles on the heading it uses', () => {
    // A selector left on h3 would silently drop the card's type.
    expect(grid).not.toContain('.proj-row h3');
    expect(grid).toContain('.proj-row h2 {');
  });
});
