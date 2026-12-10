import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN, canonicalUrl, documentTitle } from '../src/lib/meta';

describe('canonicalUrl', () => {
  it('names the one address of an indexable page', () => {
    expect(canonicalUrl('/about/', { noindex: false })).toBe('https://ralvarez.dev/about/');
    expect(canonicalUrl('/', { noindex: false })).toBe('https://ralvarez.dev/');
  });

  it('declares none on a page that keeps itself out of search results', () => {
    // The 404 said /404/ was canonical while being noindex: a route that does not exist.
    expect(canonicalUrl('/404/', { noindex: true })).toBeUndefined();
    expect(canonicalUrl('/play/bus/', { noindex: true })).toBeUndefined();
  });

  it('takes the origin from the caller, so a preview deploy does not claim the real one', () => {
    expect(canonicalUrl('/now/', { noindex: false }, 'http://localhost:4321')).toBe('http://localhost:4321/now/');
  });

  it('keeps the trailing slash the sitemap and the routes use', () => {
    expect(canonicalUrl('/projects/', { noindex: false })).toBe(`${SITE_ORIGIN}/projects/`);
  });
});

describe('documentTitle', () => {
  it('puts the page, then the section, then the site', () => {
    expect(documentTitle('projects')).toBe('projects — ralvarez.dev');
    expect(documentTitle('klevor', 'projects')).toBe('klevor — projects — ralvarez.dev');
    expect(documentTitle('not found')).toBe('not found — ralvarez.dev');
  });

  it('names the home after the person, not after the domain', () => {
    // The site used three orders: the domain first, the name first, the domain last.
    expect(documentTitle('Ramón Álvarez')).toBe('Ramón Álvarez — ralvarez.dev');
    expect(documentTitle('about')).toBe('about — ralvarez.dev');
  });
});
