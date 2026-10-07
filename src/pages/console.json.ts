import { getPublicProjects } from '../lib/content';
import type { APIRoute } from 'astro';
import { aboutParagraphs } from '../lib/scenes/tmux/profile';
import { projectTag } from '../lib/scenes/tmux/commands';
import { sortProjects } from '../lib/projects';
import { getNavRoutes } from '../lib/nav';
import { facts, links, sceneIdentity } from '../lib/site';
import { themes } from '../lib/themes';

/**
 * What the site console knows about the world, as static JSON.
 *
 * Fetched the first time the console opens, so no page pays for it up front.
 * Public projects only; built from the same sources as the pages.
 */
export const GET: APIRoute = async () => {
  const projects = sortProjects(await getPublicProjects()).map((p) => ({
    id: p.id,
    name: p.data.name,
    tag: projectTag({ stack: p.data.tags, cli: p.data.cli }),
  }));
  const bare = (url: string): string => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  const body = {
    themes: themes.map(({ id, label }) => ({ id, label })),
    routes: await getNavRoutes(),
    projects,
    contact: [
      { label: 'github', href: links.github, text: bare(links.github) },
      { label: 'linkedin', href: links.linkedin, text: bare(links.linkedin) },
      { label: 'email', href: `mailto:${links.email}`, text: links.email },
    ],
    about: aboutParagraphs(sceneIdentity),
    facts: facts.map(({ key, value }) => ({ key, value })),
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
};
