/**
 * Rules for the content files (src/content/projects, src/content/writing), as
 * pure functions so they can be tested on strings. `lintProject` and
 * `lintPost` return findings; the script decides the exit code.
 *
 * Two kinds of rule. The confidentiality rules apply to every file, drafts
 * included, because a draft is committed to the repository like anything else.
 * The completeness rules apply only to what is published: a draft is allowed
 * to be unfinished, that is what it is for.
 */

import { parse } from 'yaml';
import { deniedTerms, forbiddenWording, unapprovedUrls, urlsIn } from './confidential.mjs';

/** The sections every case study has, in order (the shape of the three that exist). */
export const PROJECT_SECTIONS = ['The problem', 'Approach', 'What I wanted to learn'];

const PLACEHOLDER = /\b(TODO|FIXME|TBD|XXX)\b|lorem ipsum|<!--/i;
const SUMMARY_MAX = 320;
const FOCUS_MAX = 120;

/** Splits `---\nfrontmatter\n---\nbody`. `data` is null when the frontmatter is missing or not valid YAML. */
export function splitSource(source) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!m) return { data: null, body: source };
  try {
    return { data: parse(m[1]) ?? {}, body: m[2] };
  } catch {
    return { data: null, body: m[2] };
  }
}

const headings = (body) => [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);

/**
 * @param {{ id: string, source: string }} file
 * @param {{ employer: string, allowedUrls: string[], repos: { id: string, repo: string }[], deniedTerms?: string[], today?: Date }} ctx
 * @returns {{ level: 'error' | 'warn', message: string }[]}
 */
function lintCommon({ source }, ctx, kind) {
  const findings = [];
  const error = (message) => findings.push({ level: 'error', message });
  const { data, body } = splitSource(source);
  if (!data) {
    error('the frontmatter is missing or is not valid YAML');
    return { findings, data: {}, body, draft: false };
  }
  const draft = data.draft === true;

  // confidentiality: always
  if (source.toLowerCase().includes(ctx.employer.toLowerCase())) {
    error(`mentions ${ctx.employer}: ${kind} content never does (docs/designs/2026-09-30-profile.md)`);
  }
  for (const w of forbiddenWording(source)) error(`wording the site must not carry: "${w}"`);
  for (const t of deniedTerms(source, ctx.deniedTerms ?? [])) error(`private term: "${t}"`);
  for (const url of unapprovedUrls(urlsIn(source), ctx.allowedUrls)) error(`link not listed in docs/designs/2026-09-30-profile.md: ${url}`);

  return { findings, data, body, draft };
}

export function lintProject(file, ctx) {
  const { findings, data, body, draft } = lintCommon(file, ctx, 'project');
  const error = (message) => findings.push({ level: 'error', message });
  const warn = (message) => findings.push({ level: 'warn', message });
  if (!data.name && !Object.keys(data).length) return findings;

  if (data.source === 'private') {
    // Private-source entries omit github; any public demo URL is still checked against profile.md above.
    if (data.github) error('a project with source: private omits github: remove github');
  } else {
    const entry = ctx.repos.find((r) => r.id === file.id);
    if (!entry) error(`"${file.id}" is not in data/repos.json: a project's repository must be allowed first`);
    else if (data.github !== `https://github.com/${entry.repo}`) {
      error(`github is ${data.github}, but data/repos.json allows https://github.com/${entry.repo}`);
    }
  }
  if (data.name !== file.id) error(`name is "${data.name}" but the file is ${file.id}.md (the name is the slug)`);

  if (draft) return findings;

  // completeness: published content only
  const found = headings(body);
  const missing = PROJECT_SECTIONS.filter((s) => !found.includes(s));
  if (missing.length) error(`missing section(s): ${missing.join(', ')}`);
  else if (PROJECT_SECTIONS.some((s, i) => found.filter((h) => PROJECT_SECTIONS.includes(h))[i] !== s)) {
    error(`sections out of order: expected ${PROJECT_SECTIONS.join(' > ')}`);
  }
  for (const section of body.split(/^##\s+/m).slice(1)) {
    const [title, ...rest] = section.split('\n');
    if (rest.join('\n').trim().length < 20) error(`section "${title.trim()}" is empty`);
  }
  if (PLACEHOLDER.test(file.source)) error('an unresolved placeholder (TODO, FIXME, TBD, lorem ipsum or an HTML comment) is in published content');

  if (typeof data.summary === 'string' && data.summary.replace(/\s+/g, ' ').trim().length > SUMMARY_MAX) {
    warn(`summary is longer than ${SUMMARY_MAX} characters: it should be one or two sentences`);
  }
  if (typeof data.focus === 'string' && data.focus.length > FOCUS_MAX) warn(`focus is longer than ${FOCUS_MAX} characters: it is one line on /now`);
  if (!Array.isArray(data.tags) || data.tags.length === 0) warn('no tags');
  else if (data.tags.some((t) => t !== String(t).toLowerCase())) warn('tags are lowercase everywhere else');
  const updated = new Date(data.updated);
  if (Number.isNaN(updated.getTime())) error(`updated is not a date: ${data.updated}`);
  else if (updated > (ctx.today ?? new Date())) error(`updated is in the future: ${data.updated}`);
  return findings;
}

export function lintPost(file, ctx) {
  const { findings, data, body, draft } = lintCommon(file, ctx, 'post');
  const error = (message) => findings.push({ level: 'error', message });
  if (!Object.keys(data).length || draft) return findings;
  if (body.trim().length < 80) error('the post has no body');
  if (PLACEHOLDER.test(file.source)) error('an unresolved placeholder (TODO, FIXME, TBD, lorem ipsum or an HTML comment) is in published content');
  const date = new Date(data.date);
  if (Number.isNaN(date.getTime())) error(`date is not a date: ${data.date}`);
  else if (date > (ctx.today ?? new Date())) error(`date is in the future: ${data.date}`);
  return findings;
}
