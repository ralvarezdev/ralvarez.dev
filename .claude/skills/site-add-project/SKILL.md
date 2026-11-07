---
name: site-add-project
version: 1.0.0
description: Add a repository to ralvarez.dev as a project with a case study, from the allowlist and the sync scaffold through an interview for the three sections to a reviewed draft. Use when the owner says to add, publish or write up a project or repo on the site.
---

# Add a project

Follow [site-authoring](../site-authoring/SKILL.md) throughout: evidence, interview,
ledger, sourced draft, approval, profile first.

## Steps

1. **Is it allowed?** Look in `data/repos.json`. If the repo is not there, say so and
   propose two changes for the owner to approve: its line in `data/repos.json`, and
   its URL (and homepage, if any) in `docs/designs/2026-09-30-profile.md` under *Projects*. Nothing is
   requested from GitHub for a repo that is not on the list.
2. **Is it public?** Run `task projects:sync`; a repo that is private or renamed is an
   error, and it stops here.
3. **Ask the decisions** (one at a time, with your recommendation):
   category (`tooling` or `robotics`), status (`active`, `wip`, `archived`), whether it
   is `pinned`, whether it is on the home, its one-line `focus` (at most 120
   characters), the `demo` URL.
4. **Scaffold.** `task projects:sync -- --scaffold owner/repo --category X` writes
   `src/content/projects/<id>.md` with `draft: true`, taking language, topics,
   homepage and the last push from GitHub. Show the owner the topics and keep only
   the tags they choose (lowercase, a handful). The scaffold's `summary` is the
   repo's description: replace it with the owner's words.
5. **Interview for the three sections.** Evidence first (README, releases, commits),
   then ask, one at a time:
   - *The problem:* what was wrong or missing before? Who had it?
   - *Approach:* what did you build, and which decision mattered? Did you try
     something and drop it? (Claim a dropped design only if the owner says so, and in
     their words.)
   - *What I wanted to learn:* what question did it answer for you, and what was the
     answer? Any number: where does it come from?
6. **Ledger and sourced draft**, as in site-authoring. Each section is two to four
   sentences. Write them into the file; the `TODO`s that remain mark real gaps.
7. **Profile first.** With the owner's OK add the project to `docs/designs/2026-09-30-profile.md`
   (*Public now*, *Project facts*, and *Featured on home* or *Current focus* if it
   applies). If it is featured on the home, mirror it in `featuredProjects` in
   `src/lib/site.ts`; `tests/profile-parity.test.ts` checks it.
8. **Publish only on a yes.** `draft: true` stays until the owner approves the text;
   then set `draft: false` and re-run the gates.
9. **Gates.** `task content:lint`, `task verify`. Offer a commit
   (`feat(content): add <id> as a project`); do not push.

## Do not

Set `status`, `category`, `pinned` or `public` without asking. Write a section the
owner has not answered. Copy the README as the case study. Add a repo that is not on
the allowlist.
