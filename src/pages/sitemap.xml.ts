import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { isoDate } from '../lib/projects';
import { routes } from '../lib/site';

/**
 * /sitemap.xml: the pages worth indexing, built from the same sources as the
 * routes (the nav, the public projects, the posts). The /play frames are
 * noindex and left out. URLs end in a slash, matching each page's canonical.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://ralvarez.dev');
  const slashed = (path: string): string => (path === '/' ? path : `${path.replace(/\/$/, '')}/`);

  const projects = await getCollection('projects', ({ data }) => data.public);
  const posts = await getCollection('writing');

  const entries: { path: string; lastmod?: Date }[] = [
    ...Object.values(routes).map((r) => ({ path: slashed(r.href) })),
    ...projects.map((p) => ({ path: `/projects/${p.id}/`, lastmod: p.data.updated })),
    ...posts.map((p) => ({ path: `/writing/${p.id}/`, lastmod: p.data.date })),
  ];

  const urls = entries
    .map(({ path, lastmod }) => {
      const loc = new URL(path, origin).href;
      return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${isoDate(lastmod)}</lastmod>` : ''}</url>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
