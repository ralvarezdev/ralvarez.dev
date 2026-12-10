import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN, canonicalUrl } from '../src/lib/meta';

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
