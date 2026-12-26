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

describe('the case study header', () => {
  const caseStudy = read('components/CaseStudy.astro');

  it('wraps the comment header on a phone instead of clipping it', () => {
    // The block is written at 76 columns: 528 px in mono. A 390 px phone ran it off the
    // pane with no sign that it scrolled, and the updated date was the part cut off.
    const mobile = caseStudy.slice(caseStudy.indexOf('@media (max-width: 640px)'));
    expect(mobile).toMatch(/\.comment-header\s*\{[^}]*white-space:\s*pre-wrap/);
    expect(mobile).toMatch(/\.comment-header\s*\{[^}]*overflow-x:\s*visible/);
  });
});

describe('the about page', () => {
  const about = read('views/AboutView.astro');

  it('offers the Spanish bio and marks it as Spanish', () => {
    // `lib/site` carries both languages and profile parity tests hold them equal; only the
    // English one was reachable on the page.
    expect(about).toContain('identity.bio.es.map');
    expect(about).toMatch(/<div lang="es">/);
  });
});
