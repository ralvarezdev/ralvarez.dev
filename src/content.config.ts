import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Public projects. Hand-curated, one file each — NOT fetched from the GitHub
 * API. See docs/site-architecture.md § Data source for why.
 *
 * Only public work goes here. Automation Labs work is confidential and must
 * never be added. See docs/profile.md § Projects.
 */
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    /** Repo name. Doubles as the slug for /projects/[slug]. */
    name: z.string(),
    /** CLI binary, when it differs from the repo name. */
    cli: z.string().optional(),
    /** Primary language(s), freeform — display only. */
    lang: z.string(),
    /** One or two sentences. Written, not generated. */
    summary: z.string(),
    /** Never "open to work" — profile.md says the opposite. */
    status: z.enum(['active', 'wip', 'archived']),
    category: z.enum(['tooling', 'robotics']),
    tags: z.array(z.string()).default([]),
    /**
     * Hand-maintained. Means "last time this was worth writing about", NOT a
     * commit timestamp — nothing fetches it.
     */
    updated: z.coerce.date(),
    github: z.url(),
    demo: z.url().optional(),
    /** One line for the /now focus panel. */
    focus: z.string().optional(),
    /** Shown in the home featured section. */
    pinned: z.boolean().default(false),
    /** Never set true for anything not publicly visible. */
    public: z.boolean().default(true),
  }),
});

export const collections = { projects };