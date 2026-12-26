# Documentation

Index and conventions for this folder. One doc type per folder; the folder and the
frontmatter `status` tell you the state.

| Folder | Holds |
|---|---|
| adr/ | Architecture decisions, numbered, immutable once accepted |
| backlog/ | inbox.md, one file per project, done/ per month |
| ideas/ plans/ designs/ | The path from thought to build |
| reviews/ changes/ | Dated records; never rewritten |
| guides/ methodology/ | Living procedures and working rules |
| templates/ archive/ | Doc templates; finished or obsolete docs |

Rules: frontmatter on every doc; relative links; drafts older than 2 months are promoted
or deleted; moving a file changes its state.
Routine: capture daily, triage weekly, prune monthly.
Check: `python3 <skill>/scripts/docs_lint.py docs`

## Index

## designs/

| Date | Doc | Status |
|---|---|---|
| 2026-05-24 | [ralvarez.dev — design brief](designs/2026-05-24-design-brief.md) | active |
| 2026-05-24 | [ralvarez.dev — Site Architecture](designs/2026-05-24-site-architecture.md) | active |
| 2026-09-30 | [ralvarez.dev — Concept (chosen)](designs/2026-09-30-concept.md) | active |
| 2026-09-30 | [Profile](designs/2026-09-30-profile.md) | active |
| 2026-10-06 | [Mockup brief](designs/2026-10-06-mockup-brief.md) | active |
| 2026-10-06 | [Workspace scope](designs/2026-10-06-workspace-scope.md) | draft |
| 2026-10-07 | [Claude Design canvas — spec, adoption and verification](designs/2026-10-07-claude-design.md) | active |
| 2026-12-23 | [Storybook for the whole site](designs/2026-12-23-storybook-astro.md) | draft |

## plans/

| Date | Doc | Status |
|---|---|---|
| 2026-12-23 | [Storybook for the whole site](plans/2026-12-23-storybook-astro.md) | draft |

## methodology/

| Date | Doc | Status |
|---|---|---|
| 2026-09-30 | [ralvarez.dev — docs](methodology/source-of-truth.md) | active |

## reviews/

| Date | Doc | Status |
|---|---|---|
| 2026-11-29 | [Frontend stack review: the site](reviews/2026-11-29-frontend-stack-review.md) | done |
| 2026-12-09 | [Web site review, 2026-12-09](reviews/2026-12-09-web-review-site.md) | done |
| 2026-12-26 | [Site visual and accessibility review, 2026-12-26](reviews/2026-12-26-site-visual-and-a11y-review.md) | done |
| 2026-12-26 | [Motion and experience review, 2026-12-26](reviews/2026-12-26-motion-and-experience-review.md) | done |

