---
name: site-authoring
version: 1.0.0
description: How text gets onto ralvarez.dev without being invented. Evidence, then interview, then a draft in which every sentence has a source the owner confirmed, then approval, then the profile first and the content second. Use whenever you are about to write, change or add copy for the site, or when another site-* skill refers to it.
---

# Authoring text for ralvarez.dev

The site's text is the owner's voice. `docs/designs/2026-09-30-profile.md` forbids inventing it, and the
facts on the site (a frame rate, a placement, a design that was dropped) are there
because the owner confirmed them. This skill is the method that makes writing
faster without breaking that. It does not generate text from a repository; it
**interviews, drafts only from what was confirmed, and shows where every sentence
came from.**

Read first, every time: `CLAUDE.md`, `docs/README.md` (precedence) and
`docs/designs/2026-09-30-profile.md`. If anything below disagrees with the profile, the profile wins.

## Hard limits

- Never describe the work at the employer. The employer and the role are public;
  the work is not. `task content:lint` and `task confidential:check` fail on it.
- Never write "open to work" or anything like it. The site exists for exposure.
- Never invent a number, date, quote, benchmark, link or claim of what was tried and
  rejected. If it is not from the owner or from evidence the owner has seen, it does
  not go in.
- Only repositories on `data/repos.json`. Only links `docs/designs/2026-09-30-profile.md` lists. The
  other socials stay unlinked. The thesis idea may be explained; its code has no link.
- `public`, `draft`, `status`, `category`, `pinned` and what appears on the home are
  the owner's decisions. Ask; do not infer.
- In memoriam text is the owner's words only.
- Do not push, and do not add AI co-author lines to commits (`commit-author`).

## The method

1. **Evidence.** Gather what the owner has not told you yet: the repo's README,
   releases, recent commits (`gh` or a GitHub MCP if available), the report of
   `task projects:sync`. Label all of it *evidence*. Evidence suggests questions; it
   is not a claim the site may make.
2. **Interview.** Ask what evidence cannot answer, **one question at a time**, with
   your recommended answer when you have one (the `grill-me` way). Always ask:
   *what must not be claimed?* and, for any number, *where does it come from?*
3. **Ledger.** Before drafting, show three lists: **confirmed** (the owner said it),
   **evidence only** (cannot be stated), **open** (must be answered). Draft only
   from the first.
4. **Draft with sources.** Present the draft as a table: sentence, source (owner's
   words, README line, commit). A sentence with no source is removed, or becomes a
   question. Prefer the owner's own phrasing; edit lightly. Gaps stay visible as
   `TODO` in a draft; they are never filled by plausible text.
5. **Approval.** The owner reads and edits. Nothing is published, and `draft` does not
   become `false`, without an explicit yes.
6. **Write the source first.** The confirmed fact goes into `docs/designs/2026-09-30-profile.md`
   (for a project: *Project facts, confirmed by the owner*), then the content file,
   then `src/lib/site.ts` where it mirrors the profile.
7. **Gates.** `task content:lint`, then `task verify`. Fix what they report; do not
   weaken a rule to pass. Offer a commit; do not push.

## Voice

Taken from what the owner has approved (the bio, the three case studies, the about
page). Match it; do not decorate it.

- First person, plain, specific. "Offloaded inference on a Hailo-8 NPU so detection
  stayed inside the control loop." Names the technology and the reason.
- Short paragraphs: two to four sentences. A section is a few lines, not an essay.
- Says what happened, in the past tense, and what was learned: "The short answer was
  yes: inference ran at around 30 fps."
- Honest about limits: "Qualified for nationals; not a win — the engineering is the
  point."
- No marketing words (passionate, cutting-edge, seamless, leverage, robust,
  world-class), no exclamation marks, no emoji, no superlatives.
- English first. Spanish text is a faithful translation of approved English, reviewed
  by the owner; never a rewrite.

## Where things live

| What | Where |
|---|---|
| Source of truth for personal content | `docs/designs/2026-09-30-profile.md` |
| The same facts as code | `src/lib/site.ts` (kept in step by `tests/profile-parity.test.ts`) |
| Projects | `src/content/projects/<id>.md`, allowed by `data/repos.json` |
| Posts | `src/content/writing/<slug>.md` |
| What the gates enforce | `docs/README.md` (content lint, confidentiality gate, drafts) |
