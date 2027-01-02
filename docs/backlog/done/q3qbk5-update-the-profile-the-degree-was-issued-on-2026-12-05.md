---
title: 'Update the profile: the degree was issued on 2026-12-05'
priority: p2
section: ralvarez-dev
---
The owner's Computer Engineering degree from Universidad Rafael Urdaneta was issued on 2026-12-05 (confirmed by the owner, 2026-12-09).

`docs/designs/2026-09-30-profile.md` (line 45) still says "degree title not yet issued" and tells writers to say only "Cum Laude", not an issued degree.

- Change that line to say the degree is issued, with the date.
- Revisit the EN and ES summaries (lines 39 and 40): "completed my studies" can become "Computer Engineer, Cum Laude".
- Check the site copy and `data/` for the same wording.
- Keep the CV repo (`ralvarezdev/cv`, `docs/guides/facts.md`) in step.

Progress (2027-01-01): updated `docs/designs/2026-09-30-profile.md` (Education line now states degree issued 2026-12-05, Cum Laude; EN/ES bio updated with owner approval to "I graduated in Computer Engineering from Universidad Rafael Urdaneta, Cum Laude" / "Me gradué de Ingeniero en Computación en la Universidad Rafael Urdaneta, Cum Laude"), mirrored in `src/lib/site.ts` (bio + education comment), and updated `.claude/skills/site-profile-edit/SKILL.md`. Note: cross-repo sync in `ralvarezdev/cv` (`docs/guides/facts.md`) is outside this workspace and still needs to be updated there.
