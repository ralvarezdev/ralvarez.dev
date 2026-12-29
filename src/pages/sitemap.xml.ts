import type { APIRoute } from "astro";
import { getPublicProjects, getPublishedPosts } from "../lib/content";
import { SITE_ORIGIN } from "../lib/meta";
import { getNavRoutes } from "../lib/nav";
import { isoDate } from "../lib/projects";

/**
 * /sitemap.xml: the pages worth indexing, built from the same sources as the
 * routes (the nav, the public projects, the posts). The /play frames are
 * noindex and left out. URLs end in a slash, matching each page's canonical.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL(SITE_ORIGIN);
  const slashed = (path: string): string => (path === "/" ? path : `${path.replace(/\/$/, "")}/`);

  const projects = await getPublicProjects();
  const posts = await getPublishedPosts();

  const rawEntries: { path: string; lastmod?: Date }[] = [
    ...(await getNavRoutes()).map((r) => ({ path: slashed(r.href) })),
    ...projects.map((p) => ({ path: `/projects/${p.id}/`, lastmod: p.data.updated })),
    ...posts.map((p) => ({ path: `/writing/${p.id}/`, lastmod: p.data.date })),
  ];

  // Deduplicate by resolved URL, keeping the entry that carries lastmod when both exist.
  const byLoc = new Map<string, Date | undefined>();
  for (const { path, lastmod } of rawEntries) {
    const loc = new URL(path, origin).href;
    const prev = byLoc.get(loc);
    if (!byLoc.has(loc) || (!prev && lastmod)) byLoc.set(loc, lastmod);
  }

  const urls = [...byLoc.entries()]
    .map(([loc, lastmod]) => `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${isoDate(lastmod)}</lastmod>` : ""}</url>`)
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
