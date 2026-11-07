---
name: site-update-now
version: 1.0.0
description: Refresh what ralvarez.dev says is current, meaning each project's focus line, its status, and when it was last worth writing about. Use when the owner says what they are working on now, asks to update /now, or a release or milestone changed what is current.
---

# Update what is current

Follow [site-authoring](../site-authoring/SKILL.md). This is the small, frequent
change, so keep it small.

## Steps

1. **Evidence.** `task projects:sync` for repository facts (archived, homepage); the
   latest release and recent commits of each allowed repo, if you can read them.
2. **Ask**, one project at a time, with a proposal from the evidence:
   - *Focus:* one line, at most 120 characters, what is being worked on now
     ("NPU inference pipeline and lidar-based navigation."). Present tense, no hype.
   - *Status:* still `active`? (`wip` and `archived` are the owner's call.)
   - *Updated:* is there something worth writing about since the date in the file?
     `updated` means "last time this was worth writing about", not the last commit.
     Change it only if the owner says so.
3. **Profile first.** Update *Current focus* in `docs/designs/2026-09-30-profile.md` (the profile says it
   is shown on the home and `/now` and was confirmed), then each project's `focus`
   (and `updated`, `status` if changed).
4. **Gates.** `task content:lint`, `task verify`. Commit message
   `chore(content): update what is current`; do not push.

## Do not

Infer a focus from commit messages and write it as if the owner said it. Bump
`updated` because a commit landed. Describe the employer's work as current.
