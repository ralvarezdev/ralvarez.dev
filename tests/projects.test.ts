import { describe, expect, it } from 'vitest';
import { activityRows, countByStatus, sortProjects, statusGlyph, statusTone, summarizeProjects, summaryLine } from '../src/lib/projects';
import { featuredProjects } from '../src/lib/site';

const entry = (id: string, updated: string) => ({ id, data: { updated: new Date(updated) } });
const ids = (list: { id: string }[]) => list.map((e) => e.id);

describe('sortProjects', () => {
  it('puts the most recently updated first', () => {
    const out = sortProjects([entry('a', '2026-01-01'), entry('b', '2026-03-01'), entry('c', '2026-02-01')]);
    expect(ids(out)).toEqual(['b', 'c', 'a']);
  });

  it('breaks a same-day tie with the featured order, not the input order', () => {
    // the collection hands entries over alphabetically
    const alphabetical = [...featuredProjects].sort().map((id) => entry(id, '2026-09-30'));
    expect(ids(sortProjects(alphabetical))).toEqual([...featuredProjects]);
  });

  it('puts unfeatured projects after the featured ones on a tie, keeping their order', () => {
    const out = sortProjects([entry('zzz', '2026-09-30'), entry('aaa', '2026-09-30'), entry(featuredProjects[0], '2026-09-30')]);
    expect(ids(out)).toEqual([featuredProjects[0], 'zzz', 'aaa']);
  });

  it('lets a newer date beat the featured order', () => {
    const out = sortProjects([entry(featuredProjects[0], '2026-01-01'), entry('other', '2026-02-01')]);
    expect(ids(out)).toEqual(['other', featuredProjects[0]]);
  });

  it('does not mutate its input', () => {
    const input = [entry('a', '2026-01-01'), entry('b', '2026-03-01')];
    sortProjects(input);
    expect(ids(input)).toEqual(['a', 'b']);
  });
});

describe('status presentation', () => {
  it('has one glyph and tone per known status', () => {
    expect(statusGlyph('active')).toBe('●');
    expect(statusTone('active')).toBe('ok');
    expect(statusTone('wip')).toBe('warn');
    expect(statusTone('archived')).toBe('dim');
  });
  it('treats an unknown status as the quietest one', () => {
    expect(statusGlyph('mystery')).toBe('○');
    expect(statusTone('mystery')).toBe('dim');
  });
});

describe('summarizeProjects', () => {
  const p = (status: string) => ({ data: { status } });

  it('counts projects and statuses, in the order the statuses first appear', () => {
    expect(summarizeProjects([p('active'), p('wip'), p('active')])).toBe('3 projects · 2 active · 1 wip');
  });

  it('uses the singular for one project', () => {
    expect(summarizeProjects([p('active')])).toBe('1 project · 1 active');
  });

  it('is just the count for none', () => {
    expect(summarizeProjects([])).toBe('0 projects');
    expect(countByStatus([])).toEqual({});
  });
});

describe('summaryLine', () => {
  it('keeps the first sentence and collapses whitespace', () => {
    expect(summaryLine('One thing.\n  And another.')).toBe('One thing.');
  });

  it('adds the closing full stop to a summary that has none', () => {
    expect(summaryLine('No stop here')).toBe('No stop here.');
  });
});

describe('activityRows', () => {
  const project = (id: string, summary: string) =>
    ({ id, data: { updated: new Date('2026-09-30'), summary, status: 'active' } }) as unknown as Parameters<typeof activityRows>[0][number];

  it('maps a project to a dated row with a one-line note', () => {
    expect(activityRows([project('a', 'First. Second.')])).toEqual([
      { date: '2026-09-30', datetime: '2026-09-30', name: 'a', note: 'First.', status: 'active', href: undefined },
    ]);
  });

  it('links the row to the case study only when asked', () => {
    expect(activityRows([project('a', 'x')], { links: true })[0]?.href).toBe('/projects/a');
  });
});
