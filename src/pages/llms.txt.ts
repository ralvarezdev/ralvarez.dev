import type { APIRoute } from "astro";
import { getPublicProjects } from "../lib/content";
import { SITE_ORIGIN } from "../lib/meta";
import { identity, links, thesis } from "../lib/site";

export const GET: APIRoute = async () => {
  const projects = await getPublicProjects();
  const lines = [
    `# ${identity.name}`,
    "",
    `> ${identity.title}. ${identity.location}.`,
    "",
    "## Links",
    "",
    `- Site: ${SITE_ORIGIN}/`,
    `- GitHub: ${links.github}`,
    `- LinkedIn: ${links.linkedin}`,
    `- Email: ${links.email}`,
    "",
    "## Projects",
    "",
    ...projects.map((p) => {
      const summary = p.data.summary.replace(/\s+/g, " ").trim();
      const repo =
        p.data.source === "public" && p.data.github
          ? ` (${p.data.github})`
          : p.data.demo
            ? ` (${p.data.demo}, source private)`
            : " (source private)";
      return `- [${p.data.name}](${SITE_ORIGIN}/projects/${p.id}): ${summary}${repo}`;
    }),
    "",
    "## Thesis",
    "",
    `- [uns-platform](${SITE_ORIGIN}/projects/uns-platform): ${thesis.summary} ${thesis.style}.`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
