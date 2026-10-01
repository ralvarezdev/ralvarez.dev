# ralvarez.dev — docs

Design and content specification for the site. **No application code lives in
this folder** — the Astro site is at the repo root.

## Source-of-truth rules

These four files disagree with each other in places, because they were written
at different times. When they conflict, the leftmost file below wins.

| Precedence | File | Owns |
|-----------|------|------|
| 1 | `profile.md` | All personal content. Name, location, role, bio, projects, links. Never hardcode content from any other doc. |
| 2 | `concept.md` | Which visual direction was chosen and why. |
| 3 | `site-architecture.md` | Routes, layouts, data model, theme system. |
| 4 | `brief.md` | Design rationale: tone, palette, typography, discipline. Historical in places. |
| — | `archive/` | Superseded. Reference only. Never build from it. |

Mockups in `ui-proposals/` are **illustrations of intent, not content**. Their
copy is invented (26 fake projects, wrong city, "open to work" badge). Copy
comes from `profile.md`; the layout comes from the mockup.

## Files

### `profile.md`
Canonical personal content: identity, links, EN/ES bio, education, experience,
achievements, skills, the 3 public projects, hobbies, setup. Filled in by
interview. Contains confidentiality rules — Automation Labs work stays off the
site, the thesis is not public, some socials are not linked.

### `concept.md`
Records the choice of the **x-series** (five per-route archetypes) over the
earlier α/β/γ concepts, lists the three posture corrections made during
reconciliation, and is honest about what the choice costs.

### `site-architecture.md`
Astro stack, route → layout → mockup map, per-page section breakdowns, theme
and font switching, content collection schema, nav placement per layout.

### `brief.md`
Locked rationale from the design walkthrough: purpose, audience (superseded),
content inventory, tone, palette tokens, typography, layout limits. Sections 2
and 3 carry inline notes about what changed.

### `ui-proposals/`
Five chosen mockups plus the token and switcher references. Open
`ui-proposals/variants/index.html` in a browser. See
`ui-proposals/README.md` for what each file is.

### `archive/`
Superseded α/β/γ exploration — 4 concept docs and 19 refinements. Kept for
design history. `archive/README.md` maps each file to what replaced it.

## Status

**Decided:** visual direction, stack, routes, data model, palette, typography,
audience posture, project inventory.

**Not decided:**
- Deployment target (Vercel / Cloudflare Pages / other)
- Component library — see below; the drift is now measured, not hypothetical
- Whether `/writing` ships at all
- `/uses` route, currently dropped

**Not started:** CI, deployment.

## Built so far

Routes live in `src/pages/`, components in `src/components/`, the projects
collection in `src/content/projects/`. `pnpm check` and `pnpm build` are clean;
`pnpm tokens:audit` gates the palette claims.

| Route | Layout | Source |
|-------|--------|--------|
| `/` | Startup landing | x7 |
| `/projects`, `/projects/[slug]` | VS Code explorer + case study | x5 |
| `/now` | TUI dashboard | x9 |
| `/about` | Terminal session | x1 |

`/writing` stays unrouted until there is a post.

**On the component-library question.** Four layouts are now built and only one
primitive has been extracted (`ProjectCard`, shared by `/` and `/projects`).
That is the honest signal: the layouts genuinely do not want the same components
— a nav bar on a terminal session is a different object from a nav bar on a
startup landing, and forcing a shared `Nav` would produce a component with six
optional props. The drift risk is narrower than it looked. `/about` and `/now`
both being terminal layouts is the one case where extraction is still
outstanding, and it is a two-line move if the markup keeps agreeing.

**On mobile.** `/projects` drops its activity bar below 900px and `/now`
collapses its index into a horizontal scroller. Both are designed, not verified
on a device.