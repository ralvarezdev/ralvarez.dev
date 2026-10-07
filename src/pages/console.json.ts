import { getPublicProjects } from '../lib/content';
import type { APIRoute } from 'astro';
import { aboutParagraphs } from '../lib/scenes/tmux/profile';
import { projectTag } from '../lib/scenes/tmux/commands';
import { sortProjects } from '../lib/projects';
import { getNavRoutes } from '../lib/nav';
import { row, type OutputLine } from '../lib/console/core';
import {
  cares,
  competitions,
  facts,
  identity,
  links,
  memoriam,
  sceneIdentity,
  skills,
  thesis,
} from '../lib/site';
import { themes } from '../lib/themes';

/**
 * What the site console knows about the world, as static JSON.
 *
 * Fetched the first time the console opens, so no page pays for it up front.
 * Public projects only; built from the same sources as the pages, so the
 * console can never disagree with them.
 */
export const GET: APIRoute = async () => {
  const projects = sortProjects(await getPublicProjects()).map((p) => ({
    id: p.id,
    name: p.data.name,
    tag: projectTag({ stack: p.data.tags, cli: p.data.cli }),
  }));
  const bare = (url: string): string => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  const about = aboutParagraphs(sceneIdentity);
  const files: Record<string, OutputLine[]> = {
    'about.md': about.map((t): OutputLine => ({ kind: 'para', text: t })),
    'robotics.md': [
      ...competitions.map((c) => row(c.event, `${c.team} · ${c.entry}`)),
      { kind: 'text', text: 'team lead and main programmer; qualified for nationals', tone: 'muted' },
    ],
    'facts.md': facts.map((f) => row(f.key, f.value)),
    'thesis.md': [
      row('summary', thesis.summary),
      row('style', thesis.style),
      row('in', thesis.inputs.join(' · ')),
      row('out', thesis.outputs.join(' · ')),
    ],
    luna: [
      { kind: 'text', text: memoriam[1].years },
      { kind: 'para', text: memoriam[1].note },
      { kind: 'links', items: [{ href: '/memorial', text: 'memorial/' }] },
    ],
  };

  const body = {
    themes: themes.map(({ id, label }) => ({ id, label })),
    routes: await getNavRoutes(),
    projects,
    contact: [
      { label: 'github', href: links.github, text: bare(links.github) },
      { label: 'linkedin', href: links.linkedin, text: bare(links.linkedin) },
      { label: 'email', href: `mailto:${links.email}`, text: links.email },
    ],
    about,
    facts: facts.map(({ key, value }) => ({ key, value })),
    whoami: {
      name: identity.name,
      role: identity.role,
      place: identity.location,
      langs: identity.coding.join(' · '),
    },
    neofetch: [
      { key: 'os', value: skills.setup[0] },
      { key: 'editor', value: skills.setup[1] },
      { key: 'shell', value: skills.setup[2] },
      { key: 'langs', value: identity.coding.join(' · ') },
      { key: 'focus', value: cares.join(' · ') },
    ],
    files,
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
};
