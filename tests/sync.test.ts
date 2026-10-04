import { describe, expect, it } from 'vitest';
import { lintProject, splitSource } from '../scripts/lib/content-lint.mjs';
import { applyFix, applyFixes, driftReport, scaffold, toMarkdown } from '../scripts/lib/sync.mjs';

const entry = { id: 'klevor', repo: 'teamsteelbot/klevor' };
const data = {
  name: 'klevor',
  lang: 'Python',
  status: 'active',
  tags: ['python', 'yolo'],
  updated: '2026-09-30',
  github: 'https://github.com/teamsteelbot/klevor',
  demo: 'https://klevor.ralvarez.dev',
};
const info = {
  full_name: 'teamsteelbot/klevor',
  private: false,
  visibility: 'public',
  archived: false,
  html_url: 'https://github.com/teamsteelbot/klevor',
  homepage: 'https://klevor.ralvarez.dev',
  language: 'Python',
  topics: ['python', 'yolo'],
  description: 'A robot.',
  pushed_at: '2026-10-01T10:00:00Z',
};
const report = (patch: Record<string, unknown> = {}, d = data) => driftReport(d, { ...info, ...patch }, entry);
const fields = (findings: { field: string }[]) => findings.map((f) => f.field);

describe('driftReport', () => {
  it('has nothing to say when the two agree', () => {
    expect(report()).toEqual([]);
  });
  it('stops with an error when the repository is private or not public', () => {
    expect(report({ private: true })).toMatchObject([{ level: 'error', field: 'visibility' }]);
    expect(report({ visibility: 'internal' })).toMatchObject([{ level: 'error', field: 'visibility' }]);
  });
  it('stops with an error when the repository was renamed', () => {
    const f = report({ full_name: 'teamsteelbot/klevor-2' });
    expect(f).toMatchObject([{ level: 'error', field: 'repo' }]);
    expect(f[0]!.message).toContain('klevor-2');
  });
  it('compares the name without regard to case', () => {
    expect(report({ full_name: 'TeamSteelBot/Klevor' })).toEqual([]);
  });
  it('proposes status: archived for an archived repository, and only warns the other way', () => {
    expect(report({ archived: true })).toMatchObject([{ field: 'status', fix: { key: 'status', value: 'archived' } }]);
    const back = report({ archived: false }, { ...data, status: 'archived' });
    expect(back).toMatchObject([{ level: 'warn', field: 'status' }]);
    expect(back[0]).not.toHaveProperty('fix');
  });
  it('proposes the homepage as demo when they differ, ignoring a trailing slash', () => {
    expect(report({ homepage: 'https://other.dev' })).toMatchObject([{ field: 'demo', fix: { key: 'demo', value: 'https://other.dev' } }]);
    expect(report({ homepage: 'https://klevor.ralvarez.dev/' })).toEqual([]);
  });
  it('only notes a demo with no homepage, and fixes nothing', () => {
    const f = report({ homepage: '' });
    expect(f).toMatchObject([{ level: 'info', field: 'demo' }]);
    expect(f[0]).not.toHaveProperty('fix');
  });
  it('warns when the primary language is not in lang, but not for a multi-language lang', () => {
    expect(fields(report({ language: 'Go' }))).toEqual(['lang']);
    expect(report({ language: 'Go' }, { ...data, lang: 'Python, Go' })).toEqual([]);
  });
  it('lists topics that are not tags, as information', () => {
    const f = report({ topics: ['python', 'npu'] });
    expect(f).toMatchObject([{ level: 'info', field: 'tags' }]);
    expect(f[0]!.message).toContain('npu');
  });
  it('notes a push long after `updated`, not a recent one', () => {
    expect(fields(report({ pushed_at: '2026-12-01T00:00:00Z' }))).toEqual(['updated']);
    expect(report({ pushed_at: '2026-10-10T00:00:00Z' })).toEqual([]);
  });
  it('fixes nothing that is hand-written: summary, category, focus, pinned are never proposed', () => {
    const all = report({ archived: true, homepage: 'https://x.dev', language: 'Go', topics: ['z'], pushed_at: '2027-01-01T00:00:00Z', description: 'Different.' });
    for (const f of all) if ('fix' in f) expect(['status', 'demo']).toContain((f as { fix: { key: string } }).fix.key);
  });
});

const source = `---
name: klevor
status: active
github: https://github.com/teamsteelbot/klevor
demo: https://klevor.ralvarez.dev
pinned: true
---

## The problem

Body stays.
`;

describe('applyFix', () => {
  it('replaces a key in place and leaves everything else alone', () => {
    const out = applyFix(source, { key: 'status', value: 'archived' });
    expect(out).toContain('status: archived');
    expect(out.replace('status: archived', 'status: active')).toBe(source);
  });
  it('adds a missing key after github', () => {
    const out = applyFix(source.replace(/demo:.*\n/, ''), { key: 'demo', value: 'https://new.dev' });
    expect(splitSource(out).data.demo).toBe('https://new.dev');
    expect(out.indexOf('demo:')).toBeGreaterThan(out.indexOf('github:'));
  });
  it('never edits the body, even where it looks like frontmatter', () => {
    const tricky = source + '\nstatus: not frontmatter\n';
    expect(applyFix(tricky, { key: 'status', value: 'archived' })).toContain('status: not frontmatter');
  });
  it('applies the fixes of a report, skipping findings without one', () => {
    const out = applyFixes(source, [{ field: 'x' }, { field: 'status', fix: { key: 'status', value: 'archived' } }, { field: 'demo', fix: { key: 'demo', value: 'https://n.dev' } }]);
    expect(splitSource(out).data).toMatchObject({ status: 'archived', demo: 'https://n.dev' });
  });
});

describe('scaffold', () => {
  const text = scaffold(info, { id: 'klevor', category: 'robotics' });
  const { data, body } = splitSource(text);

  it('is a draft built from the repository, with the category it was given', () => {
    expect(data).toMatchObject({ name: 'klevor', lang: 'Python', category: 'robotics', status: 'wip', draft: true, github: info.html_url, demo: info.homepage });
    expect(data.tags).toEqual(['python', 'yolo']);
    expect(String(data.updated)).toContain('2026-10-01');
  });
  it('has the three sections, to be written by the owner', () => {
    expect(body).toMatch(/## The problem[\s\S]*## Approach[\s\S]*## What I wanted to learn/);
    expect(body).toContain('TODO');
  });
  it('passes the content lint as a draft: unfinished is allowed, confidential is not', () => {
    const ctx = { employer: 'Automation Labs', allowedUrls: [info.html_url, info.homepage], repos: [entry], deniedTerms: [] };
    expect(lintProject({ id: 'klevor', source: text }, ctx)).toEqual([]);
  });
  it('would be refused as published: the placeholders must be written over first', () => {
    const ctx = { employer: 'Automation Labs', allowedUrls: [info.html_url, info.homepage], repos: [entry], deniedTerms: [] };
    const published = text.replace('draft: true', 'draft: false');
    expect(lintProject({ id: 'klevor', source: published }, ctx).length).toBeGreaterThan(0);
  });
});

describe('toMarkdown', () => {
  it('writes a line per finding and a tick for a clean project', () => {
    const md = toMarkdown([
      { entry, findings: [{ level: 'warn', field: 'demo', message: 'differs', fix: { key: 'demo', value: 'https://n.dev' } }] },
      { entry: { id: 'vtitan', repo: 'x/y' }, findings: [] },
    ]);
    expect(md).toContain('**klevor** (demo): differs → fixed: `demo: https://n.dev`');
    expect(md).toContain('✓ **vtitan**');
  });
});
