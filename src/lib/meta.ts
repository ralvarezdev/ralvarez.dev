/**
 * What a page declares about itself to a machine: the canonical URL, and (see
 * `documentTitle`) the title. The rules live here, not in the layout, so a test
 * can hold them.
 */

/** The origin every absolute URL on the site is built from. */
export const SITE_ORIGIN = 'https://ralvarez.dev';

export interface PageIndexing {
  /** The page keeps itself out of search results (`noindex`). */
  noindex: boolean;
}

/**
 * The canonical URL of a page, or `undefined` when the page must not declare
 * one.
 *
 * A canonical names the one address a crawler should index. A page that says
 * `noindex` has already told the crawler not to index it (the 404, the embedded
 * demos), so a canonical there is a contradiction: it pointed `/404/` at a route
 * that does not exist.
 */
export function canonicalUrl(
  pathname: string,
  { noindex }: PageIndexing,
  site: string = SITE_ORIGIN,
): string | undefined {
  if (noindex) return undefined;
  return new URL(pathname, site).href;
}

/**
 * The document title of a page: its own name, then the section it sits in, then
 * the site — `Klevor — projects — ralvarez.dev`.
 *
 * One function because the site had three patterns (the home led with the
 * domain, /about led with the name, the rest trailed it), so a visitor moving
 * between pages saw the site's name in a different place each time.
 */
export function documentTitle(...parts: string[]): string {
  return [...parts, 'ralvarez.dev'].join(' — ');
}
