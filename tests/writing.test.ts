import { describe, expect, it } from 'vitest';
import { isoDate, monthYear, readingTime, sortPosts, type PostData } from '../src/lib/writing';

const post = (id: string, date: string) => ({
  id,
  data: { title: id, description: '', date: new Date(date), tags: [], minutes: 1 } satisfies PostData,
});

describe('sortPosts', () => {
  it('puts the newest first', () => {
    const out = sortPosts([post('a', '2026-01-01'), post('b', '2026-03-01'), post('c', '2026-02-01')]);
    expect(out.map((p) => p.id)).toEqual(['b', 'c', 'a']);
  });
  it('breaks a same-date tie on the slug, whatever order the posts arrive in', () => {
    const one = sortPosts([post('zeta', '2026-05-05'), post('alpha', '2026-05-05')]);
    const two = sortPosts([post('alpha', '2026-05-05'), post('zeta', '2026-05-05')]);
    expect(one.map((p) => p.id)).toEqual(['alpha', 'zeta']);
    expect(two.map((p) => p.id)).toEqual(['alpha', 'zeta']);
  });
  it('does not mutate its input', () => {
    const input = [post('a', '2026-01-01'), post('b', '2026-03-01')];
    sortPosts(input);
    expect(input.map((p) => p.id)).toEqual(['a', 'b']);
  });
});

describe('formatting', () => {
  it('writes a date as ISO', () => {
    expect(isoDate(new Date('2026-09-30T12:00:00Z'))).toBe('2026-09-30');
  });
  it('writes the reading time', () => {
    expect(readingTime(7)).toBe('7 min read');
  });
  it('writes month and year in English', () => {
    expect(monthYear(new Date('2026-09-15T12:00:00Z'))).toBe('September 2026');
  });
});
