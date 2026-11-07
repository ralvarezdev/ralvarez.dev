---
name: site-profile-edit
version: 1.0.0
description: Add or change a personal fact on ralvarez.dev (an achievement, skill, education line, hobby, fun fact, link or in memoriam entry) in docs/designs/2026-09-30-profile.md first and then in src/lib/site.ts, with the parity test as the check. Use when the owner gives a new fact about themselves for the site or says something on the site is wrong.
---

# Edit the profile

Follow [site-authoring](../site-authoring/SKILL.md). The profile is the highest
precedence document in the repository; the code mirrors it.

## Steps

1. **Classify the fact** and find its section in `docs/designs/2026-09-30-profile.md`: identity, links,
   bio, education, experience, achievements, skills, projects, hobbies, facts, uses,
   in memoriam.
2. **Check the limits** before writing it: the employer's work is not a fact the site
   may state; the other socials stay unlinked (profile *Links*); the thesis has no
   source link; an in memoriam entry is the owner's words, with the link only if they
   approve it.
3. **Confirm the wording** with the owner. A claim about honours, dates, placements or
   status is stated exactly as the owner says it ("Cum Laude", never "graduated" while
   the degree is not issued; "qualified for nationals", not "won").
4. **Edit `docs/designs/2026-09-30-profile.md` first.**
5. **Mirror it in `src/lib/site.ts`** where the site uses it (`identity`, `education`,
   `competitions`, `skills`, `facts`, `memoriam`, `links`, `featuredProjects`). If it
   is in the bio, change both languages: the English as agreed, the Spanish as a
   faithful translation the owner reviews.
6. **Parity.** `pnpm exec vitest run tests/profile-parity.test.ts` must pass: it reads
   the profile and fails if the code says anything different. If a new kind of fact
   is not covered, add a case to that test.
7. **Gates.** `task verify`. Commit `docs(profile): <what changed>`; do not push.

## A new link

A URL on the site must be listed in `docs/designs/2026-09-30-profile.md` first; `task confidential:check`
fails otherwise. Ask the owner to confirm it is meant to be public.
