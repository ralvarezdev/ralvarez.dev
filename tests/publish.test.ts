import { describe, expect, it } from 'vitest';
import { isPublicProject, isPublishedPost } from '../src/lib/publish';

describe('what is published', () => {
  it('shows a public project that is not a draft', () => {
    expect(isPublicProject({ public: true, draft: false })).toBe(true);
  });
  it('hides a draft, even a public one', () => {
    expect(isPublicProject({ public: true, draft: true })).toBe(false);
  });
  it('hides a project that is not public, draft or not', () => {
    expect(isPublicProject({ public: false, draft: false })).toBe(false);
    expect(isPublicProject({ public: false, draft: true })).toBe(false);
  });
  it('shows a post unless it is a draft', () => {
    expect(isPublishedPost({ draft: false })).toBe(true);
    expect(isPublishedPost({ draft: true })).toBe(false);
  });
});
