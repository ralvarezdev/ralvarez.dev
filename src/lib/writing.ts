/**
 * Helpers for the /writing routes (x3).
 *
 * The sidebar is shared between the index and the article view, and both need
 * the same list. Kept here rather than in the layout so the sort order is
 * defined once — an index sorted one way and a sidebar sorted another is the
 * kind of drift that only shows up once there are enough posts to notice.
 */

export interface PostData {
  title: string;
  description: string;
  date: Date;
  tags: string[];
  minutes: number;
}

/** Newest first. Ties break on slug so the order is stable across builds —
 *  without it, two posts sharing a date can swap places between builds. */
export function sortPosts<T extends { id: string; data: PostData }>(posts: T[]): T[] {
  return [...posts].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

export const readingTime = (minutes: number): string =>
  `${minutes} min read`;

/** "September 2026" — month precision is what an index needs, and a full date
 *  on every row reads as noise when several posts share a month. */
export function monthYear(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
