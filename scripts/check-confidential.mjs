#!/usr/bin/env node
/**
 * Fails when the built site (dist/) breaks the confidentiality rules.
 *
 *   task confidential:check        (needs `task build` first)
 *
 *   1. Every external URL is one docs/designs/2026-09-30-profile.md lists, or the site's own.
 *      A new link means a new line in profile.md first.
 *   2. Every mention of the employer is one of the approved phrases in
 *      data/confidentiality.json.
 *   3. No wording that says the owner is looking for work.
 *   4. None of the owner's private terms, if any are set: the env var
 *      CONFIDENTIAL_TERMS (comma separated; a CI secret) or the gitignored
 *      file .confidential-terms (one per line). They are not in the repository
 *      because listing them would leak them.
 *
 * Exit code is non-zero on any finding, so it can gate CI.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deniedTerms, embeddedText, forbiddenWording, unapprovedMentions, unapprovedUrls, urlsIn, visibleText } from './lib/confidential.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
if (!existsSync(DIST)) {
  console.error('dist/ not found: run `task build` first.');
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const policy = JSON.parse(readFileSync(join(ROOT, 'data/confidentiality.json'), 'utf8'));
const allowedUrls = urlsIn(readFileSync(join(ROOT, 'docs/designs/2026-09-30-profile.md'), 'utf8'));

const termsFile = join(ROOT, '.confidential-terms');
const terms = [
  ...(process.env.CONFIDENTIAL_TERMS ?? '').split(','),
  ...(existsSync(termsFile) ? readFileSync(termsFile, 'utf8').split('\n') : []),
]
  .map((t) => t.trim())
  .filter(Boolean);

const findings = [];
const report = (file, rule, detail) => findings.push(`${file.slice(DIST.length)}: ${rule}: ${detail}`);

const files = walk(DIST).filter((f) => /\.(html|json|js|css|svg|xml|txt|webmanifest)$/.test(f));
for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  // What a reader sees, and what a page carries without showing it. The raw
  // markup is no use for phrases: tags sit between the words.
  const texts = file.endsWith('.html') ? [visibleText(raw), embeddedText(raw)] : [raw];

  for (const url of unapprovedUrls(urlsIn(raw), allowedUrls)) report(file, 'external URL not in profile.md', url);
  for (const text of texts) {
    for (const ctx of unapprovedMentions(text, policy.employer, policy.approvedMentions)) {
      report(file, `unapproved mention of ${policy.employer}`, `…${ctx}…`);
    }
    for (const w of forbiddenWording(text)) report(file, 'wording the site must not carry', w);
    for (const t of deniedTerms(text, terms)) report(file, 'private term', t);
  }
}

const unique = [...new Set(findings)];
if (unique.length) {
  console.error(`\n${unique.length} confidentiality finding(s):\n`);
  for (const f of unique) console.error(`  ${f}`);
  console.error('\nSee docs/designs/2026-09-30-profile.md and data/confidentiality.json.\n');
  process.exit(1);
}
const note = terms.length ? `${terms.length} private term(s) checked` : 'no private terms configured (CONFIDENTIAL_TERMS or .confidential-terms)';
console.log(`${files.length} files: URLs, employer mentions and wording are within policy; ${note}.`);
