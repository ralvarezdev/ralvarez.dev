import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Public projects. Hand-curated, one file each — NOT fetched from the GitHub
 * API. See docs/designs/2026-05-24-site-architecture.md § Data source for why.
 *
 * Only public work goes here. Automation Labs work is confidential and must
 * never be added. See docs/designs/2026-09-30-profile.md § Projects.
 */
const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: z
    .object({
      /** Repo name. Doubles as the slug for /projects/[slug]. */
      name: z.string(),
      /** CLI binary, when it differs from the repo name. */
      cli: z.string().optional(),
      /** Primary language(s), freeform — display only. */
      lang: z.string(),
      /** One or two sentences. Written, not generated. */
      summary: z.string(),
      /** Never "open to work" — docs/designs/2026-09-30-profile.md says the opposite. */
      status: z.enum(["active", "wip", "archived"]),
      category: z.enum(["tooling", "robotics", "platform", "app"]),
      tags: z.array(z.string()).default([]),
      /**
       * Hand-maintained. Means "last time this was worth writing about", NOT a
       * commit timestamp — nothing fetches it.
       */
      updated: z.coerce.date(),
      /** Absent only for `source: private`. */
      github: z.url().optional(),
      /**
       * `private`: the source is not public, so there is no repository to link
       * (e.g. the thesis and private-source personal apps); an approved public
       * landing-page `demo` URL listed in docs/designs/2026-09-30-profile.md is still allowed.
       */
      source: z.enum(["public", "private"]).default("public"),
      demo: z.url().optional(),
      /** One line for the /now focus panel. */
      focus: z.string().optional(),
      /** Shown in the home featured section. */
      pinned: z.boolean().default(false),
      /** Never set true for anything not publicly visible. */
      public: z.boolean().default(true),
      /** A work in progress: kept out of every page, the sitemap, the console and the scenes until it is false. */
      draft: z.boolean().default(false),
    })
    .refine((d) => (d.source === "private" ? !d.github : Boolean(d.github)), {
      message: "a public project links its github; a private-source project omits github",
      path: ["github"],
    }),
});

/**
 * Long-form posts. Empty on purpose — x3.html's four articles are invented, and
 * writing fabricated posts in someone else's voice is worse than shipping an
 * empty index. Add `src/content/writing/<slug>.md` to publish; the route, the
 * sidebar and the table of contents all derive from whatever is here.
 *
 * Nothing may describe Automation Labs work. See docs/designs/2026-09-30-profile.md.
 */
const writing = defineCollection({
  loader: glob({ base: "./src/content/writing", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences. Used for the index entry and the meta description. */
    description: z.string(),
    /** Publication date. Drives index order — newest first. */
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    /**
     * Reading time in minutes. Hand-maintained rather than computed, because a
     * computed estimate needs the rendered body and would put a counter in the
     * build for a number nobody verifies.
     */
    minutes: z.number().int().positive(),
    /** Kept out of the index, the sitemap and the route until it is false. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writing };
