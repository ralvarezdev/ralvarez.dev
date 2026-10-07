import { getPublishedPosts } from './content';
import { routes } from './site';

/**
 * The routes that are linked from the nav, the explorer, the status bar, the
 * sitemap and the console. /writing is left out until a post exists: the route
 * still renders, but nothing points at an empty page.
 */
export async function getNavRoutes() {
  const hasPosts = (await getPublishedPosts()).length > 0;
  return Object.values(routes).filter((r) => r !== routes.writing || hasPosts);
}
