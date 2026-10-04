#!/usr/bin/env node
/**
 * Claude Code PostToolUse hook (see .claude/settings.json).
 *
 * After an edit to the site's content or its source of truth, runs the quick
 * checks that apply (scripts/lib/hook.mjs). On a failure it prints the output
 * to stderr and exits 2, which hands it back to the agent so it fixes the file
 * instead of leaving a broken one for the commit gate to find. Silent and
 * exit 0 for any other file.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checksFor } from '../lib/hook.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

let payload = {};
try {
  payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}

const file = payload.tool_input?.file_path;
if (typeof file !== 'string') process.exit(0);

const rel = relative(ROOT, file).split(sep).join('/');
if (rel.startsWith('..')) process.exit(0); // outside the repository

const failures = [];
for (const { label, command } of checksFor(rel)) {
  const run = spawnSync(command[0], command.slice(1), { cwd: ROOT, encoding: 'utf8' });
  if (run.status !== 0) failures.push(`${label} failed after editing ${rel}:\n${run.stdout}${run.stderr}`);
}

if (failures.length) {
  process.stderr.write(`${failures.join('\n')}\nFix the file; \`task verify\` runs the same checks and more.\n`);
  process.exit(2);
}
