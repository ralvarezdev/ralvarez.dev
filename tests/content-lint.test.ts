import { describe, expect, it } from 'vitest';
import { PROJECT_SECTIONS, lintPost, lintProject, splitSource } from '../scripts/lib/content-lint.mjs';

const ctx = {
  employer: 'Automation Labs',
  allowedUrls: ['https://github.com/ralvarezdev/ralvaskills', 'https://github.com/teamsteelbot/klevor'],
  repos: [
    { id: 'ralvaskills', repo: 'ralvarezdev/ralvaskills' },
    { id: 'klevor', repo: 'teamsteelbot/klevor' },
  ],
  deniedTerms: [] as string[],
  today: new Date('2026-10-05'),
};

const body = `
## The problem

A real paragraph about the problem, long enough to count as written.

## Approach

A real paragraph about the approach, long enough to count as written.

## What I wanted to learn

A real paragraph about the learning, long enough to count as written.
`;

function project(front: Record<string, string> = {}, text = body, id = 'klevor') {
  const fields = {
    name: id,
    lang: 'Python',
    summary: 'A robot.',
    status: 'active',
    category: 'robotics',
    tags: '[python, yolo]',
    updated: '2026-09-30',
    github: 'https://github.com/teamsteelbot/klevor',
    ...front,
  };
  const yaml = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
  return { id, source: `---\n${yaml}\n---\n${text}` };
}
const errors = (findings: { level: string; message: string }[]) => findings.filter((f) => f.level === 'error').map((f) => f.message);
const warnings = (findings: { level: string; message: string }[]) => findings.filter((f) => f.level === 'warn').map((f) => f.message);

describe('splitSource', () => {
  it('splits frontmatter and body', () => {
    const { data, body: text } = splitSource('---\na: 1\nb: [x, y]\n---\nHello');
    expect(data).toEqual({ a: 1, b: ['x', 'y'] });
    expect(text).toBe('Hello');
  });
  it('reports missing or broken frontmatter as null data', () => {
    expect(splitSource('no frontmatter').data).toBeNull();
    expect(splitSource('---\na: [unclosed\n---\nbody').data).toBeNull();
  });
});

describe('lintProject: a project whose source is not public', () => {
  const noRepo = (front: Record<string, string> = {}) => {
    const p = project({ source: 'private', ...front }, body, 'uns-platform');
    return { ...p, source: p.source.replace(/^github:.*\n/m, '') };
  };
  it('needs no allowed repository', () => {
    expect(errors(lintProject(noRepo({ draft: 'true' }), ctx))).toEqual([]);
  });
  it('may not link a repository', () => {
    const f = lintProject(project({ source: 'private', draft: 'true' }, body, 'uns-platform'), ctx);
    expect(errors(f).join()).toMatch(/omits github/);
  });
  it('may include an approved demo URL from profile.md', () => {
    const okCtx = { ...ctx, allowedUrls: [...ctx.allowedUrls, 'https://fi.ralva.dev'] };
    const p = project({ source: 'private', draft: 'true', demo: 'https://fi.ralva.dev' }, body, 'ralvafi');
    const noGithub = { ...p, source: p.source.replace(/^github:.*\n/m, '') };
    expect(errors(lintProject(noGithub, okCtx))).toEqual([]);
  });
  it('rejects a demo URL not listed in profile.md', () => {
    const p = project({ source: 'private', draft: 'true', demo: 'https://unlisted.example.com' }, body, 'ralvafi');
    const noGithub = { ...p, source: p.source.replace(/^github:.*\n/m, '') };
    expect(errors(lintProject(noGithub, ctx)).join()).toMatch(/link not listed in docs\/designs\/2026-09-30-profile\.md/);
  });
});

describe('lintProject: a good project', () => {
  it('has no findings', () => {
    expect(lintProject(project(), ctx)).toEqual([]);
  });
});

describe('lintProject: the repository allowlist', () => {
  it('rejects a project that is not in data/repos.json', () => {
    expect(errors(lintProject(project({ name: 'ghost' }, body, 'ghost'), ctx)).join()).toMatch(/not in data\/repos\.json/);
  });
  it('rejects a github URL that differs from the allowed repository', () => {
    const f = lintProject(project({ github: 'https://github.com/someone/else' }), ctx);
    expect(errors(f).join()).toMatch(/data\/repos\.json allows https:\/\/github\.com\/teamsteelbot\/klevor/);
  });
  it('rejects a name that is not the file name', () => {
    expect(errors(lintProject(project({ name: 'other' }), ctx)).join()).toMatch(/the name is the slug/);
  });
});

describe('lintProject: confidentiality (drafts included)', () => {
  it('rejects any mention of the employer in a project', () => {
    const f = lintProject(project({ draft: 'true' }, body + '\nBuilt at Automation Labs.'), ctx);
    expect(errors(f).join()).toMatch(/mentions Automation Labs/);
  });
  it('rejects "open to work" wording', () => {
    expect(errors(lintProject(project({ draft: 'true' }, body + '\nI am open to work.'), ctx)).join()).toMatch(/must not carry/);
  });
  it('rejects a link profile.md does not list', () => {
    const f = lintProject(project({}, body + '\nSee https://twitter.com/x for more.'), ctx);
    expect(errors(f).join()).toMatch(/link not listed in docs\/designs\/2026-09-30-profile\.md: https:\/\/twitter\.com\/x/);
  });
  it('rejects a private term', () => {
    const f = lintProject(project({ draft: 'true' }, body + '\nfor ACME'), { ...ctx, deniedTerms: ['acme'] });
    expect(errors(f).join()).toMatch(/private term: "acme"/);
  });
});

describe('lintProject: completeness of published content', () => {
  it('rejects a missing section', () => {
    const f = lintProject(project({}, body.replace('## Approach', '## Something else')), ctx);
    expect(errors(f).join()).toMatch(/missing section\(s\): Approach/);
  });
  it('rejects sections out of order', () => {
    const [problem, approach, learn] = body.trim().split(/\n(?=## )/);
    const f = lintProject(project({}, [approach, problem, learn].join('\n')), ctx);
    expect(errors(f).join()).toMatch(/out of order/);
  });
  it('rejects an empty section', () => {
    const f = lintProject(project({}, body.replace(/A real paragraph about the approach, long enough to count as written\./, '')), ctx);
    expect(errors(f).join()).toMatch(/section "Approach" is empty/);
  });
  it('rejects a placeholder', () => {
    expect(errors(lintProject(project({}, body + '\nTODO: finish'), ctx)).join()).toMatch(/placeholder/);
    expect(errors(lintProject(project({}, body + '\n<!-- note -->'), ctx)).join()).toMatch(/placeholder/);
  });
  it('rejects an updated date in the future or not a date', () => {
    expect(errors(lintProject(project({ updated: '2027-01-01' }), ctx)).join()).toMatch(/in the future/);
    expect(errors(lintProject(project({ updated: 'soon' }), ctx)).join()).toMatch(/not a date/);
  });
  it('warns about a long summary, a long focus, missing tags and tags in capitals', () => {
    const long = 'x'.repeat(400);
    expect(warnings(lintProject(project({ summary: long }), ctx)).join()).toMatch(/summary is longer/);
    expect(warnings(lintProject(project({ focus: long }), ctx)).join()).toMatch(/focus is longer/);
    expect(warnings(lintProject(project({ tags: '[]' }), ctx)).join()).toMatch(/no tags/);
    expect(warnings(lintProject(project({ tags: '[Python]' }), ctx)).join()).toMatch(/lowercase/);
  });
});

describe('lintProject: drafts', () => {
  it('may be unfinished: no sections, a placeholder, an empty body', () => {
    expect(lintProject(project({ draft: 'true' }, 'TODO write this'), ctx)).toEqual([]);
  });
  it('are still held to the allowlist', () => {
    expect(errors(lintProject(project({ draft: 'true', github: 'https://github.com/a/b' }), ctx)).join()).toMatch(/allows/);
  });
});

describe('lintPost', () => {
  const post = (front: string, text: string) => ({ id: 'p', source: `---\ntitle: T\ndescription: D\ndate: 2026-09-01\nminutes: 3\n${front}\n---\n${text}` });
  const long = 'A post body that is long enough to count as written text for the reader. '.repeat(3);

  it('accepts a real post', () => {
    expect(lintPost(post('', long), ctx)).toEqual([]);
  });
  it('rejects an empty body, a placeholder and a future date when published', () => {
    expect(errors(lintPost(post('', 'short'), ctx)).join()).toMatch(/no body/);
    expect(errors(lintPost(post('', long + ' TODO'), ctx)).join()).toMatch(/placeholder/);
    expect(errors(lintPost({ id: 'p', source: post('', long).source.replace('2026-09-01', '2027-09-01') }, ctx)).join()).toMatch(/in the future/);
  });
  it('lets a draft be empty, but not mention the employer', () => {
    expect(lintPost(post('draft: true', ''), ctx)).toEqual([]);
    expect(errors(lintPost(post('draft: true', 'At Automation Labs'), ctx)).join()).toMatch(/mentions Automation Labs/);
  });
});

describe('the shape of a case study', () => {
  it('is the three sections of the projects that exist', () => {
    expect(PROJECT_SECTIONS).toEqual(['The problem', 'Approach', 'What I wanted to learn']);
  });
});
