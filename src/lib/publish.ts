/**
 * What counts as published. A project is on the site when it is public and not
 * a draft; a post when it is not a draft. A draft is how new content is
 * written without it reaching a page, the sitemap, the console or a scene:
 * everything reads the collections through src/lib/content.ts, which applies
 * these.
 */

export const isPublicProject = (data: { public: boolean; draft: boolean }): boolean => data.public && !data.draft;

export const isPublishedPost = (data: { draft: boolean }): boolean => !data.draft;
