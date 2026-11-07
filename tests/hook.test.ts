import { describe, expect, it } from 'vitest';
import { checksFor } from '../scripts/lib/hook.mjs';

const labels = (path: string) => checksFor(path).map((c: { label: string }) => c.label);

describe('checksFor', () => {
  it('lints a project or a post', () => {
    expect(labels('src/content/projects/klevor.md')).toEqual(['content lint']);
    expect(labels('src/content/writing/first.md')).toEqual(['content lint']);
  });
  it('lints when the allowlist or the confidentiality policy changes', () => {
    expect(labels('data/repos.json')).toEqual(['content lint']);
    expect(labels('data/confidentiality.json')).toEqual(['content lint']);
  });
  it('checks the profile against the code, and the code against the profile', () => {
    expect(labels('docs/designs/2026-09-30-profile.md')).toEqual(['content lint', 'profile parity']);
    expect(labels('src/lib/site.ts')).toEqual(['profile parity']);
  });
  it('ignores everything else', () => {
    for (const p of ['src/pages/index.astro', 'docs/README.md', 'src/content/projects/notes.txt', 'package.json', '../outside.md']) {
      expect(checksFor(p), p).toEqual([]);
    }
  });
});
