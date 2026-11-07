import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = join(ROOT, '.claude/skills');
const taskfile = readFileSync(join(ROOT, 'Taskfile.yml'), 'utf8');
const tasks = new Set([...taskfile.matchAll(/^ {2}([\w:-]+):\s*$/gm)].map((m) => m[1]));

const siteSkills = readdirSync(SKILLS).filter((d) => d.startsWith('site-'));

describe('the site-* skills', () => {
  it('exist: authoring plus the four jobs', () => {
    expect(siteSkills.sort()).toEqual(['site-add-project', 'site-authoring', 'site-profile-edit', 'site-update-now', 'site-write-post']);
  });

  for (const dir of siteSkills) {
    const source = readFileSync(join(SKILLS, dir, 'SKILL.md'), 'utf8');
    const front = parse(/^---\n([\s\S]*?)\n---/.exec(source)![1]!);

    describe(dir, () => {
      it('has frontmatter named after its directory, with a description that says when to use it', () => {
        expect(front.name).toBe(dir);
        expect(front.description).toMatch(/Use when/);
      });
      it('links only to files that exist', () => {
        for (const m of source.matchAll(/\]\((\.[^)#]+)\)/g)) {
          expect(existsSync(join(SKILLS, dir, m[1]!)), `${dir}: ${m[1]}`).toBe(true);
        }
      });
      it('names only tasks the Taskfile defines', () => {
        for (const m of source.matchAll(/`task ([\w:-]+)/g)) expect(tasks.has(m[1]!), `${dir}: task ${m[1]}`).toBe(true);
      });
      it('names only scripts and tests that exist', () => {
        for (const m of source.matchAll(/`(?:pnpm exec vitest run )?((?:tests|scripts|docs|data|src)\/[\w./-]+)`/g)) {
          const path = m[1]!.replace(/<[^>]+>/g, 'x');
          if (/[x*]/.test(m[1]!.replace(/<[^>]+>/g, '')) && m[1]!.includes('<')) continue; // a template path, not a file
          expect(existsSync(join(ROOT, path)), `${dir}: ${m[1]}`).toBe(true);
        }
      });
    });
  }

  it('repeats the hard limits the gates enforce: employer, open to work, allowlist, links', () => {
    const core = readFileSync(join(SKILLS, 'site-authoring/SKILL.md'), 'utf8');
    for (const phrase of ['employer', 'open to work', 'data/repos.json', '`docs/designs/2026-09-30-profile.md` lists', 'task content:lint', 'task confidential:check']) {
      expect(core, phrase).toContain(phrase);
    }
  });
});
