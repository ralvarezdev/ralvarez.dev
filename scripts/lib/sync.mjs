/**
 * What GitHub says about an allowed repository, compared with what the site's
 * file for it says. Pure functions; scripts/sync-projects.mjs does the fetching
 * and the writing.
 *
 * The site's text is hand-written and stays that way. Only a few facts are
 * mechanical enough to fix from the API (the archived state, the homepage);
 * everything else is reported for a person to decide.
 */

import { splitSource } from './content-lint.mjs';

const same = (a, b) => String(a ?? '').replace(/\/+$/, '').toLowerCase() === String(b ?? '').replace(/\/+$/, '').toLowerCase();
const DAY = 24 * 60 * 60 * 1000;

/**
 * @param {Record<string, any>} data  the project's frontmatter
 * @param {Record<string, any>} info  GET /repos/{owner}/{repo}
 * @param {{ id: string, repo: string }} entry  its line in data/repos.json
 * @returns {{ level: 'error' | 'warn' | 'info', field: string, message: string, fix?: { key: string, value: string } }[]}
 */
export function driftReport(data, info, entry) {
  const out = [];
  const add = (level, field, message, fix) => out.push({ level, field, message, ...(fix ? { fix } : {}) });

  if (info.private === true || (info.visibility && info.visibility !== 'public')) {
    add('error', 'visibility', `${entry.repo} is not public: it must not be on the site`);
    return out;
  }
  if (!same(info.full_name, entry.repo)) {
    add('error', 'repo', `${entry.repo} is now ${info.full_name}: update data/repos.json, docs/designs/2026-09-30-profile.md and the project file together`);
    return out;
  }

  if (info.archived && data.status !== 'archived') {
    add('warn', 'status', 'the repository is archived but status is not', { key: 'status', value: 'archived' });
  } else if (!info.archived && data.status === 'archived') {
    add('warn', 'status', 'status is archived but the repository is not');
  }

  const homepage = (info.homepage ?? '').trim();
  if (homepage && !same(homepage, data.demo)) {
    add('warn', 'demo', `the repository's homepage is ${homepage}, demo is ${data.demo ?? 'not set'}`, { key: 'demo', value: homepage });
  } else if (!homepage && data.demo) {
    add('info', 'demo', 'demo is set but the repository has no homepage');
  }

  if (info.language && !String(data.lang ?? '').toLowerCase().includes(info.language.toLowerCase())) {
    add('warn', 'lang', `GitHub's primary language is ${info.language}; lang says "${data.lang}"`);
  }

  const missing = (info.topics ?? []).filter((t) => !(data.tags ?? []).includes(t));
  if (missing.length) add('info', 'tags', `topics not in tags: ${missing.join(', ')}`);

  if (info.pushed_at && data.updated) {
    const days = Math.round((new Date(info.pushed_at) - new Date(data.updated)) / DAY);
    if (days > 30) add('info', 'updated', `pushed ${days} days after updated (${String(data.updated).slice(0, 10)}): is the case study or focus out of date?`);
  }
  return out;
}

/** Sets `key: value` in the frontmatter, in place, or adds it after `github:`. Returns the new source. */
export function applyFix(source, { key, value }) {
  const line = new RegExp(`^${key}:.*$`, 'm');
  const head = /^---\r?\n[\s\S]*?\r?\n---/.exec(source)?.[0] ?? '';
  if (line.test(head)) return source.replace(head, head.replace(line, `${key}: ${value}`));
  if (/^github:.*$/m.test(head)) return source.replace(head, head.replace(/^(github:.*)$/m, `$1\n${key}: ${value}`));
  throw new Error(`cannot place "${key}": the frontmatter has no github line`);
}

export function applyFixes(source, findings) {
  return findings.reduce((text, f) => (f.fix ? applyFix(text, f.fix) : text), source);
}

/**
 * A draft project file for an allowed repository that has none. The category
 * is a decision, so it is an argument, never inferred. The body is the three
 * sections with what each is for; the text is the owner's to write.
 */
export function scaffold(info, { id, category }) {
  const tags = (info.topics ?? []).map((t) => `${t}`.toLowerCase());
  const lines = [
    '---',
    `name: ${id}`,
    `lang: ${info.language ?? 'TODO'}`,
    'summary: >-',
    `  ${(info.description ?? 'TODO: one or two sentences, in your words.').trim()}`,
    'status: wip',
    `category: ${category}`,
    `tags: [${tags.join(', ')}]`,
    `updated: ${String(info.pushed_at ?? new Date().toISOString()).slice(0, 10)}`,
    `github: ${info.html_url}`,
    ...(info.homepage ? [`demo: ${info.homepage.trim()}`] : []),
    'draft: true',
    '---',
    '',
    '## The problem',
    '',
    'TODO: what was wrong or missing, in a few sentences.',
    '',
    '## Approach',
    '',
    'TODO: what you built and the decision that mattered.',
    '',
    '## What I wanted to learn',
    '',
    'TODO: the question this project answered for you.',
    '',
  ];
  return lines.join('\n');
}

/** The report as Markdown, for a pull request body. */
export function toMarkdown(results) {
  const icon = { error: '✗', warn: '!', info: '·' };
  const rows = results.flatMap(({ entry, findings }) =>
    findings.length ? findings.map((f) => `- ${icon[f.level]} **${entry.id}** (${f.field}): ${f.message}${f.fix ? ` → fixed: \`${f.fix.key}: ${f.fix.value}\`` : ''}`) : [`- ✓ **${entry.id}**: nothing to report`],
  );
  return ['# Project sync', '', ...rows, ''].join('\n');
}

export { splitSource };
