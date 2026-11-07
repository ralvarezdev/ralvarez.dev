#!/usr/bin/env node
/**
 * Lints src/content/projects and src/content/writing.
 *
 *   task content:lint
 *
 * Confidentiality rules for every file, drafts included; completeness rules
 * (the three sections, no placeholders, a real body) for published content
 * only. See scripts/lib/content-lint.mjs. Errors exit 1; warnings do not.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitSource, lintPost, lintProject } from './lib/content-lint.mjs';
import { urlsIn } from './lib/confidential.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

const policy = JSON.parse(read('data/confidentiality.json'));
const termsFile = join(ROOT, '.confidential-terms');
const ctx = {
  employer: policy.employer,
  allowedUrls: urlsIn(read('docs/designs/2026-09-30-profile.md')),
  repos: JSON.parse(read('data/repos.json')).repos,
  deniedTerms: [
    ...(process.env.CONFIDENTIAL_TERMS ?? '').split(','),
    ...(existsSync(termsFile) ? readFileSync(termsFile, 'utf8').split('\n') : []),
  ]
    .map((t) => t.trim())
    .filter(Boolean),
};

let errors = 0;
let warnings = 0;
let drafts = 0;
let files = 0;

for (const [dir, lint] of [
  ['src/content/projects', lintProject],
  ['src/content/writing', lintPost],
]) {
  if (!existsSync(join(ROOT, dir))) continue;
  for (const name of readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.md'))) {
    const source = read(`${dir}/${name}`);
    files += 1;
    if (splitSource(source).data?.draft === true) drafts += 1;
    for (const { level, message } of lint({ id: name.replace(/\.md$/, ''), source }, ctx)) {
      const line = `  ${level === 'error' ? '✗' : '!'} ${dir}/${name}: ${message}`;
      if (level === 'error') {
        errors += 1;
        console.error(line);
      } else {
        warnings += 1;
        console.warn(line);
      }
    }
  }
}

const tail = `${files} content file(s), ${drafts} draft(s), ${warnings} warning(s)`;
if (errors) {
  console.error(`\n${errors} error(s); ${tail}.\n`);
  process.exit(1);
}
console.log(`${tail}: no errors.`);
