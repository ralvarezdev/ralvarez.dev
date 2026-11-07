import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ROOT = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), 'utf8');

const { repos } = JSON.parse(read('data/repos.json')) as { repos: { id: string; repo: string }[] };

/** The flat `key: value` lines of a project's frontmatter: enough for github, public and draft. */
function frontmatter(source: string): Record<string, string> {
  const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? '';
  return Object.fromEntries([...block.matchAll(/^([a-z]+):\s*(\S.*)$/gm)].map((m) => [m[1]!, m[2]!.trim()]));
}

interface Project {
  id: string;
  github?: string;
  public?: string;
  source?: string;
}

const projects: Project[] = readdirSync(new URL('src/content/projects/', ROOT))
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ id: f.replace(/\.md$/, ''), ...frontmatter(read(`src/content/projects/${f}`)) }));

describe('data/repos.json', () => {
  it('has unique ids and unique repositories', () => {
    expect(new Set(repos.map((r) => r.id)).size).toBe(repos.length);
    expect(new Set(repos.map((r) => r.repo.toLowerCase())).size).toBe(repos.length);
  });
  it('names repositories as owner/name', () => {
    for (const r of repos) expect(r.repo, r.id).toMatch(/^[\w.-]+\/[\w.-]+$/);
  });
  it('is the allowlist of the projects: every project in the content is on it, at its own repository', () => {
    for (const p of projects.filter((p) => p.source !== 'private')) {
      const entry = repos.find((r) => r.id === p.id);
      expect(entry, `${p.id} is not in data/repos.json`).toBeDefined();
      expect(p.github, p.id).toBe(`https://github.com/${entry!.repo}`);
    }
  });
  it('lists no repository without a case study, so nothing is allowed that is not on the site', () => {
    for (const r of repos) expect(projects.some((p) => p.id === r.id), `${r.id} has no src/content/projects/${r.id}.md`).toBe(true);
  });
  it('lets a project omit its repository only with source: private, and then links nothing', () => {
    for (const p of projects.filter((p) => !p.github)) {
      expect(p.source, `${p.id} has no github and is not source: private`).toBe('private');
    }
    for (const p of projects.filter((p) => p.source === 'private')) {
      expect(p.github, `${p.id} is source: private but links a repository`).toBeUndefined();
    }
  });
  it('only lets a public project link its repository once profile.md lists it', () => {
    const profile = read('docs/designs/2026-09-30-profile.md');
    for (const p of projects.filter((p) => p.public !== 'false' && p.source !== 'private')) {
      expect(profile, `${p.id}: ${p.github} is not in docs/designs/2026-09-30-profile.md`).toContain(p.github!);
    }
  });
});
