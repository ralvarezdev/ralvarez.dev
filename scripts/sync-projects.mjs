#!/usr/bin/env node
/**
 * Compares the allowed repositories (data/repos.json) with GitHub, and with
 * the site's file for each.
 *
 *   task projects:sync                     report what differs; changes nothing
 *   task projects:sync -- --write          also apply the mechanical fixes
 *   task projects:sync -- --scaffold owner/repo --category tooling|robotics|platform|app
 *                                          write a draft file for an allowed repo that has none
 *   ... --report FILE                      also write the report as Markdown
 *
 * Only repositories on the allowlist are ever requested. Nothing is fetched at
 * build time: this is a reviewed writer (the scheduled workflow opens a pull
 * request), so the site's hand-written text never changes without a person
 * reading the diff. The summary, the sections, status (except "archived"),
 * category, focus, pinned and `updated` are never touched.
 *
 * GITHUB_TOKEN is used when set (a higher rate limit); public data needs none.
 * Exit code is 1 on an error: a repository that is private, gone, or renamed.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyFixes, driftReport, scaffold, splitSource, toMarkdown } from './lib/sync.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const { repos } = JSON.parse(readFileSync(join(ROOT, 'data/repos.json'), 'utf8'));
const fileOf = (id) => join(ROOT, 'src/content/projects', `${id}.md`);

async function fetchRepo(repo) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'ralvarez.dev-sync' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (res.status === 404) return { missing: true };
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${repo}${res.status === 403 ? ' (rate limit? set GITHUB_TOKEN)' : ''}`);
  return res.json();
}

/* scaffold one */
const target = option('--scaffold');
if (target) {
  const entry = repos.find((r) => r.repo.toLowerCase() === target.toLowerCase());
  const category = option('--category');
  if (!entry) fail(`${target} is not in data/repos.json: add it there first (and its URL to docs/designs/2026-09-30-profile.md)`);
  if (!['tooling', 'robotics', 'platform', 'app'].includes(category ?? '')) fail('--category tooling|robotics|platform|app is required: it is a decision, not inferred');
  if (existsSync(fileOf(entry.id))) fail(`src/content/projects/${entry.id}.md already exists`);
  const info = await fetchRepo(entry.repo);
  if (info.missing) fail(`${entry.repo} was not found on GitHub`);
  const findings = driftReport({ status: 'wip', lang: info.language ?? '' }, info, entry).filter((f) => f.level === 'error');
  if (findings.length) fail(findings.map((f) => f.message).join('; '));
  writeFileSync(fileOf(entry.id), scaffold(info, { id: entry.id, category }));
  console.log(`wrote src/content/projects/${entry.id}.md as a draft (draft: true). Write the three sections, then set draft: false.`);
  process.exit(0);
}

/* report, and fix */
let errors = 0;
const results = [];
for (const entry of repos) {
  const path = fileOf(entry.id);
  if (!existsSync(path)) {
    results.push({ entry, findings: [{ level: 'info', field: 'file', message: `no src/content/projects/${entry.id}.md yet: run with --scaffold ${entry.repo} --category ...` }] });
    continue;
  }
  const source = readFileSync(path, 'utf8');
  const { data } = splitSource(source);
  const info = await fetchRepo(entry.repo);
  const findings = info.missing
    ? [{ level: 'error', field: 'repo', message: `${entry.repo} was not found: private, renamed or deleted` }]
    : driftReport(data ?? {}, info, entry);
  errors += findings.filter((f) => f.level === 'error').length;
  if (flag('--write') && findings.some((f) => f.fix)) {
    writeFileSync(path, applyFixes(source, findings));
  }
  results.push({ entry, findings });
}

const icon = { error: '✗', warn: '!', info: '·' };
for (const { entry, findings } of results) {
  if (!findings.length) console.log(`  ✓ ${entry.id}`);
  for (const f of findings) {
    console.log(`  ${icon[f.level]} ${entry.id} (${f.field}): ${f.message}${f.fix && flag('--write') ? `  [fixed: ${f.fix.key}: ${f.fix.value}]` : ''}`);
  }
}
const report = option('--report');
if (report) writeFileSync(report, toMarkdown(results));
process.exit(errors ? 1 : 0);

function fail(message) {
  console.error(`sync-projects: ${message}`);
  process.exit(1);
}
