/**
 * The machine-readable description of the owner: schema.org `Person`, which a
 * search engine reads from the home page's `<script type="application/ld+json">`.
 *
 * Built from `lib/site` so it cannot drift from the copy, and deliberately
 * without `worksFor`: the employer may only appear in one of the approved
 * phrases of `data/confidentiality.json`, and a bare name in a JSON field is not
 * one of them. What the JSON says is what the page says.
 */

import { SITE_ORIGIN } from "./meta";
import { education, identity, links, skills } from "./site";

export interface PersonSchema {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  url: string;
  jobTitle: string;
  address: {
    "@type": "PostalAddress";
    addressLocality: string;
    addressCountry: string;
  };
  alumniOf: {
    "@type": "CollegeOrUniversity";
    name: string;
  };
  knowsAbout: string[];
  knowsLanguage: string[];
  sameAs: string[];
}

/** The Person the home page declares. */
export function personSchema(): PersonSchema {
  // "Maracaibo, Venezuela" in the profile: schema.org wants the two apart.
  const [locality] = identity.location.split(",");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: identity.name,
    url: `${SITE_ORIGIN}/`,
    jobTitle: identity.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: locality ?? identity.location,
      addressCountry: "VE",
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
    knowsAbout: [...identity.coding, ...skills.backend, ...skills.tooling],
    knowsLanguage: [...identity.languages],
    sameAs: [links.github, links.linkedin],
  };
}

/** The script block the page carries. JSON-LD is data, never executed. */
export function personJsonLd(): string {
  return JSON.stringify(personSchema());
}

export interface ProjectSchema {
  "@context": "https://schema.org";
  "@type": "CreativeWork" | "SoftwareSourceCode";
  name: string;
  description: string;
  url: string;
  author: {
    "@type": "Person";
    name: string;
    url: string;
  };
  programmingLanguage?: string;
  codeRepository?: string;
}

/** Structured data for a project case study; omits codeRepository for private sources. */
export function projectJsonLd(project: {
  id: string;
  name: string;
  summary: string;
  lang: string;
  source: "public" | "private";
  github?: string | undefined;
}): string {
  const isPublic = project.source === "public" && Boolean(project.github);
  const schema: ProjectSchema = {
    "@context": "https://schema.org",
    "@type": isPublic ? "SoftwareSourceCode" : "CreativeWork",
    name: project.name,
    description: project.summary.replace(/\s+/g, " ").trim(),
    url: `${SITE_ORIGIN}/projects/${project.id}`,
    author: { "@type": "Person", name: identity.name, url: `${SITE_ORIGIN}/` },
    ...(isPublic && project.github ? { programmingLanguage: project.lang, codeRepository: project.github } : {}),
  };
  return JSON.stringify(schema);
}
