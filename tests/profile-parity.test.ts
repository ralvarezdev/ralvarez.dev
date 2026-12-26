import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  competitions,
  cares,
  education,
  facts,
  featuredProjects,
  identity,
  links,
  memoriam,
  skillGroups,
  skills,
  thesis,
} from '../src/lib/site';

/**
 * src/lib/site.ts mirrors docs/designs/2026-09-30-profile.md by hand. The profile wins when they
 * disagree, so these tests fail on the code side: a changed fact has to be
 * changed in both places, profile first.
 */

const profile = readFileSync(new URL('../docs/designs/2026-09-30-profile.md', import.meta.url), 'utf8');

/** The text after `- **Label:**` on one line. */
const field = (label: string): string => new RegExp(`^- \\*\\*${label}:\\*\\*\\s*(.+)$`, 'm').exec(profile)?.[1]?.trim() ?? '';
/** Apostrophes and dashes in one form, so typography does not count as a difference. */
const plain = (s: string): string => s.replace(/[’‘]/g, "'").replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
const has = (needle: string): boolean => plain(profile).toLowerCase().includes(plain(needle).toLowerCase());

describe('identity', () => {
  it('matches the profile', () => {
    expect(identity.name).toBe(field('Name'));
    expect(identity.title).toBe(field('Title / tagline'));
    expect(identity.location).toBe(field('Location'));
    expect(identity.nationality).toBe(field('Nationality'));
    expect(field('Current work')).toContain(identity.company);
  });
  it('has the same bio in English and Spanish', () => {
    expect(plain(identity.bio.en.join(' '))).toBe(plain(field('EN')));
    expect(plain(identity.bio.es.join(' '))).toBe(plain(field('ES')));
  });
  it('has the same links', () => {
    expect(links.github).toBe(field('GitHub'));
    expect(links.linkedin).toBe(field('LinkedIn'));
    expect(links.email).toBe(field('Contact email'));
  });
  it('lists the languages the profile lists, without the limited one', () => {
    for (const lang of identity.coding) expect(has(lang), lang).toBe(true);
    expect(identity.coding).not.toContain('Rust');
  });
});

describe('education and thesis', () => {
  it('matches the profile', () => {
    expect(has(education.school)).toBe(true);
    expect(has(education.degree)).toBe(true);
    expect(has(education.years)).toBe(true);
    expect(has(`**${education.honours}**`)).toBe(true);
  });
  it('explains the thesis idea the profile allows, and names no repository for it', () => {
    for (const x of [...thesis.inputs, ...thesis.outputs, 'NATS', thesis.style]) expect(has(x), x).toBe(true);
    expect(JSON.stringify(thesis)).not.toMatch(/https?:\/\//);
  });
});

describe('competitions', () => {
  it('has the events, teams and entries of the profile', () => {
    for (const c of competitions) {
      expect(has(`**${c.event}**`), c.event).toBe(true);
      expect(has(`**${c.team}**`), c.team).toBe(true);
      const entry = c.entry.replace(/^robot /, '');
      expect(has(entry), entry).toBe(true);
    }
  });
});

describe('skills, facts and the daily setup', () => {
  it('only lists skills the profile lists', () => {
    for (const s of [...skills.backend, ...skills.tooling, ...skills.setup]) expect(has(s), s).toBe(true);
    for (const g of skillGroups) {
      for (const item of g.items) expect(has(item), `${g.id}:${item}`).toBe(true);
    }
  });
  it('only states facts the profile has', () => {
    for (const word of ['Minecraft', 'Docker', 'Heroic', 'Fallout', 'The Last of Us', 'Uncharted', 'GNOME', 'Fedora', 'Zed', 'zsh']) {
      expect(has(word), word).toBe(true);
    }
    expect(facts.length).toBeGreaterThan(0);
  });
  it('cares about what the profile says', () => {
    for (const c of cares) expect(has(c), c).toBe(true);
  });
});

describe('in memoriam', () => {
  it('has the people, years and the one approved link', () => {
    for (const m of memoriam) {
      expect(has(`**${m.name}**`), m.name).toBe(true);
      expect(has(m.years), m.years).toBe(true);
      if ('href' in m) {
        expect(has(m.href), m.href).toBe(true);
        expect(has(m.handle), m.handle).toBe(true);
      }
    }
    expect(memoriam.filter((m) => 'href' in m)).toHaveLength(1);
  });
});

describe('featured projects', () => {
  it('are the ones the profile features, in its order', () => {
    const listed = field('Featured on home')
      .split(',')
      .map((s) => s.trim().toLowerCase());
    expect([...featuredProjects]).toEqual(listed);
  });
});
