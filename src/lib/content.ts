import { getCollection } from 'astro:content';
import { isPublicProject, isPublishedPost } from './publish';

/** The projects on the site. Read the collection through this, never directly: drafts and non-public entries stay out. */
export const getPublicProjects = () => getCollection('projects', ({ data }) => isPublicProject(data));

/** The posts on the site, drafts excluded. */
export const getPublishedPosts = () => getCollection('writing', ({ data }) => isPublishedPost(data));
