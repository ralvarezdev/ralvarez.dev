# 2026-10-07 - Workspace redesign canvas

- **status:** decided
- **question:** What should the workspace redesign look like across its pages and states?
- **related:** [Claude Design record](../../../docs/designs/2026-10-07-claude-design.md)
- **pages:** `handoff.md` (binding brief), `index.html` (compressed local canvas gallery, gitignored), `boards/` and `assets/` (extracted shared boards/assets), `assets/canvas/index.html` (27 source boards).
- **variants:** generated boards; the original 16 MB single-file viewer was reduced to ~2 MB by deduplicating shared payloads.
- **verified:** static check on the round; viewer opens from `file://`.
- **supersedes:** none
- **superseded_by:** none
