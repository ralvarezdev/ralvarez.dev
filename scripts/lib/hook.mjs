/**
 * Which checks a file edit should trigger. Used by the Claude Code hook
 * (scripts/hooks/content-guard.mjs); pure so it can be tested.
 *
 * The checks are the quick ones, under a second each: the content lint and the
 * profile parity test. The full gate (`task verify`) is for before a commit.
 */

const LINT = { label: 'content lint', command: ['node', 'scripts/lint-content.mjs'] };
const PARITY = { label: 'profile parity', command: ['pnpm', 'exec', 'vitest', 'run', 'tests/profile-parity.test.ts'] };

/** @param {string} path  repo-relative, with forward slashes */
export function checksFor(path) {
  if (/^src\/content\/(projects|writing)\/.+\.md$/.test(path)) return [LINT];
  if (/^data\/(repos|confidentiality)\.json$/.test(path)) return [LINT];
  if (path === 'docs/designs/2026-09-30-profile.md') return [LINT, PARITY];
  if (path === 'src/lib/site.ts') return [PARITY];
  return [];
}
