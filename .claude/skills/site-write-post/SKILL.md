---
name: site-write-post
version: 1.0.0
description: Turn the owner's notes into a post for /writing on ralvarez.dev, as a draft in their voice that they edit and approve. Use when the owner wants to write, outline or publish an article, note or write-up on the site.
---

# Write a post

Follow [site-authoring](../site-authoring/SKILL.md). A post is the longest text on the
site and the one most tempted to invent: this skill works from **the owner's notes**
and structures them; it does not supply the ideas.

## Steps

1. **Topic and point.** Ask what the post is about and the one thing a reader should
   take away. `docs/designs/2026-09-30-profile.md` says the writing topics are undecided, so ask rather
   than propose a calendar. Check it is not about the employer's work.
2. **Notes.** Ask the owner to dump everything they have: bullets, a README, a thread,
   voice-note text, code. Ask what they do *not* want to say.
3. **Outline.** Propose headings from the notes only; each heading points to the notes
   that feed it. Agree the outline before drafting.
4. **Draft** from the notes, in the owner's phrasing, with the sources table of
   site-authoring. Where the notes do not cover a step, leave a visible
   `TODO: <what is missing>` and ask. Do not bridge a gap with plausible text.
5. **Frontmatter**, in `src/content/writing/<slug>.md`: `title`, `description` (one or
   two sentences), `date` (ask, do not assume today), `tags` (lowercase),
   `minutes` (words divided by 200, rounded up, confirmed), `draft: true`.
6. **Edit loop.** The owner edits; apply their changes; repeat. Check every claim,
   number and link against their notes.
7. **Publish only on a yes.** Set `draft: false`. The lint then requires a real body,
   no placeholders and a date that is not in the future.
8. **Gates.** `task content:lint`, `task verify`. Mention that the first post turns
   `/writing` from its empty state into an index (and that the roadmap asks whether
   the section stays in the nav). Commit `feat(content): add the post <slug>`; do not
   push.

## Do not

Pick a topic, write an opinion the owner did not state, add a source or a link they
did not give, or finish a half-made argument to make the post feel complete.
