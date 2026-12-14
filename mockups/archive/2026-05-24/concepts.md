# ralvarez.dev — concept proposals (SUPERSEDED)

> **Archived. Do not build from this file.** These three directions were
> explored and not chosen. The shipped decision is the **x-series**, recorded in
> [`../../../docs/designs/2026-09-30-concept.md`](../../../docs/designs/2026-09-30-concept.md). See
> [`../README.md`](../README.md) for what replaced what.
>
> Kept for design history. All copy below predates `profile.md` and is wrong
> (wrong name spelling, Madrid, 26 projects).
# ralvarez.dev — concept proposals (SUPERSEDED)

> **Archived. Do not build from this file.** These three directions were
> explored and not chosen. The shipped decision is the **x-series**, recorded in
> [`../../../docs/designs/2026-09-30-concept.md`](../../../docs/designs/2026-09-30-concept.md). See
> [`../README.md`](../README.md) for what replaced what.
>
> Kept for design history. All copy below predates `profile.md` and is wrong
> (wrong name spelling, Madrid, 26 projects).

Three concept directions built on the locked brief (`brief.md`). Each one varies
on **how much terminal motif** is used and **where it lands** in the editorial
skeleton. The brief is shared; the proposals diverge only on visual posture.

After picking one, this file is replaced by a single `concept.md` that becomes
the implementer's spec.

> Quick navigation:
> - [Concept α — Editorial Restrained](#concept-α--editorial-restrained)
> - [Concept β — Editorial Punctuated](#concept-β--editorial-punctuated)
> - [Concept γ — Editorial with Terminal Projects](#concept-γ--editorial-with-terminal-projects)
> - [Picking](#picking)

---

## Concept α — Editorial Restrained

### One-line pitch
A clean editorial portfolio with a single terminal hero — the dev signal is one moment, not a recurring motif.

### Brief
- Purpose: Portfolio + Writing hub
- Audience: Recruiters/clients (primary) + peers
- Tone: minimal + polished + confident
- Visual archetype: Editorial / Swiss
- Terminal accents: **hero only** — `> whoami` block at the top of the homepage
- Palette: Tokyo Night

### Information architecture
```
/                    home — terminal hero + editorial projects + now + writing teaser
/projects            full editorial grid (GitHub-fed)
  /projects/rsk      case study [deferred content]
  /projects/ralvaskills
/writing             essays index [deferred]
/now                 hybrid (paragraph + activity timeline, editorial-styled)
/uses                [deferred]
/resume              PDF link [deferred]
contact              footer
```

### Homepage strategy
The terminal hero is a single moment of dev-coded delight — `> whoami` renders
name + tagline in monospace inside a Tokyo Night-colored block. Below it, the
page returns to clean editorial: sans-serif type, generous spacing, project
cards as quiet rectangles with a one-paragraph blurb and "Read case study →"
link. The 30-second recruiter scan absorbs name, role, two projects, and a
contact path.

### Sample copy voice
> `~/ralvarez.dev $ whoami`
>
> **Ramon Alvarez**
> Backend developer building CLI tools and developer tooling.
> Currently shipping `rsk`, a skill registry for Claude Code.

### What this concept sacrifices
- **Recurring dev signal.** After the hero scrolls offscreen, the page reads as a generic (if polished) editorial portfolio. A peer who scrolls past the hero may not get repeated "this is a dev site" cues.
- **Differentiation from `rauno.me` / `paco.me`.** This is the safest pick — it's also the most-imitated archetype.
- **Personality.** Minimal-polished-confident with one terminal block is restrained almost to coldness. Plus side: no risk of overreach.

### ASCII homepage wireframe
```
+------------------------------------------------------------------------------+
| ralvarez.dev                          projects   writing   now   uses   /    |
+------------------------------------------------------------------------------+
|                                                                              |
|  +-- terminal hero -----------------------------------------------------+    |
|  |  ~/ralvarez.dev $ whoami                                             |    |
|  |                                                                      |    |
|  |  Ramon Alvarez                                                       |    |
|  |  Backend developer · CLI tools · developer tooling                   |    |
|  |                                                                      |    |
|  |  Currently shipping rsk, a skill registry for Claude Code.           |    |
|  +----------------------------------------------------------------------+    |
|                                                                              |
|                                                                              |
|  Projects                                                                    |
|  ─────────                                                                   |
|                                                                              |
|  rsk                                                                v0.3     |
|  A skill registry CLI for Claude Code. Caches, versions, and shares          |
|  reusable skills across machines.                                            |
|                                                       Read case study →     |
|                                                                              |
|  ralvaskills                                                        v0.2     |
|  Personal AI skills toolkit — curated skills, prompts, and workflows.        |
|                                                       Read case study →     |
|                                                                              |
|                                                                              |
|  Now                                                                         |
|  ─────                                                                       |
|                                                                              |
|  Shipping rsk v1.0 — registry caching and worktree support.                  |
|  Also building this site.                                                    |
|                                                                              |
|  Recent activity                                                             |
|    2026-05-22  rsk           v0.3.1  patch release                           |
|    2026-05-18  ralvaskills   commit  add skill                               |
|    2026-05-10  rsk           v0.3.0  registry caching                        |
|                                                                              |
|                                                                              |
|  Writing                                                                     |
|  ─────────                                                                   |
|  (coming soon)                                                               |
|                                                                              |
+------------------------------------------------------------------------------+
| email · github · linkedin · rss                                              |
+------------------------------------------------------------------------------+
```

---

## Concept β — Editorial Punctuated

### One-line pitch
Editorial layout, with the terminal motif used twice — as a hero and as the activity feed — so the dev signal recurs without taking over.

### Brief
- Purpose: Portfolio + Writing hub
- Audience: Recruiters/clients (primary) + peers
- Tone: minimal + polished + confident
- Visual archetype: Editorial / Swiss
- Terminal accents: **hero (`> whoami`) + recent-activity feed (`$ tail -n 5 activity.log`)**
- Palette: Tokyo Night

### Information architecture
```
/                    home — terminal hero + editorial projects + Now + terminal activity feed
/projects            editorial grid (GitHub-fed)
  /projects/rsk      case study [deferred]
  /projects/ralvaskills
/writing             essays index [deferred]
/now                 hybrid (paragraph + terminal-styled activity log)
/uses                [deferred]
/resume              PDF link [deferred]
contact              footer
```

### Homepage strategy
Same editorial backbone as α, but the recent-activity feed at the bottom is
rendered as a terminal block — `$ tail -n 5 ~/activity.log` followed by five
lines of date / repo / event. This creates a visual rhyme: the page opens
and closes with terminal moments, with quiet editorial content in between.
The two terminal blocks reinforce each other without becoming the dominant
visual language.

### Sample copy voice
> `~/ralvarez.dev $ whoami`
>
> Ramon Alvarez — backend developer, CLI tools, developer tooling.
>
> *(Later, in the activity block:)*
>
> `$ tail -n 5 ~/activity.log`
> `2026-05-22  rsk           v0.3.1   patch release`

### What this concept sacrifices
- **Conceptual purity.** Two terminal blocks risk reading as "design tic" if executed poorly. They must look like the same component, not two cosmetic stickers.
- **Editorial calm.** α breathes more between hero and footer. β has another visual node demanding attention.
- **Less differentiation than γ.** Most editorial dev sites have a hero + a recent-posts strip; β just styles the strip as terminal output.

### ASCII homepage wireframe
```
+------------------------------------------------------------------------------+
| ralvarez.dev                          projects   writing   now   uses   /    |
+------------------------------------------------------------------------------+
|                                                                              |
|  +-- terminal hero -----------------------------------------------------+    |
|  |  ~/ralvarez.dev $ whoami                                             |    |
|  |                                                                      |    |
|  |  Ramon Alvarez                                                       |    |
|  |  Backend developer · CLI tools · developer tooling                   |    |
|  +----------------------------------------------------------------------+    |
|                                                                              |
|  Projects                                                                    |
|  ─────────                                                                   |
|                                                                              |
|  rsk                                                                v0.3     |
|  A skill registry CLI for Claude Code.            Read case study →         |
|                                                                              |
|  ralvaskills                                                        v0.2     |
|  Personal AI skills toolkit.                      Read case study →         |
|                                                                              |
|                                                                              |
|  Now                                                                         |
|  ─────                                                                       |
|  Shipping rsk v1.0 — registry caching + worktree support.                    |
|  Also building this site.                                                    |
|                                                                              |
|  +-- terminal activity feed -------------------------------------------+     |
|  |  $ tail -n 5 ~/activity.log                                         |     |
|  |  2026-05-22  rsk           v0.3.1   patch release                   |     |
|  |  2026-05-18  ralvaskills   commit   add skill                       |     |
|  |  2026-05-10  rsk           v0.3.0   registry caching                |     |
|  |  2026-05-02  ralvaskills   commit   readme tweaks                   |     |
|  |  2026-04-28  rsk           commit   cache fix                       |     |
|  +---------------------------------------------------------------------+     |
|                                                                              |
+------------------------------------------------------------------------------+
| email · github · linkedin · rss                                              |
+------------------------------------------------------------------------------+
```

---

## Concept γ — Editorial with Terminal Projects

### One-line pitch
Editorial layout with one bold move: the projects section is rendered as a `ls -la` directory listing — the page demonstrates the metaphor it's selling.

### Brief
- Purpose: Portfolio + Writing hub
- Audience: Recruiters/clients (primary) + peers
- Tone: minimal + polished + confident
- Visual archetype: Editorial / Swiss
- Terminal accents: **projects section only** — rendered as a faux `ls -la projects/` directory listing
- Palette: Tokyo Night

### Information architecture
```
/                    home — editorial hero + terminal-styled projects + Now + writing
/projects            full editorial grid (the homepage section is a teaser)
  /projects/rsk      case study (mixed editorial + code blocks)
  /projects/ralvaskills
/writing             essays index [deferred]
/now                 hybrid (paragraph + editorial activity timeline)
/uses                [deferred]
/resume              PDF link [deferred]
contact              footer
```

### Homepage strategy
The hero is clean editorial — name as large display type, role as subhead, no
terminal frame. The differentiator hits at the projects section: a faux
`$ ls -la projects/` listing where each project row reads as a directory entry
with verbose metadata (last commit date as "modified", lines-of-code or stars
as "size", language tag, version). Below the listing, the same project names
get a short editorial blurb for context.

This is the highest-differentiation concept because the projects section *is*
the demo of the dev-tools metaphor. The format reinforces "this person builds
in terminals" without using the terminal motif as decoration elsewhere.

### Sample copy voice
> # Ramon Alvarez
>
> Backend developer building CLI tools and developer tooling.
> Currently shipping `rsk`.
>
> *(Later, in the projects block:)*
>
> ```
> $ ls -la ~/projects/
> drwxr-xr-x  rsk            v0.3.1   2026-05-22   go,cli         ⭐ 42
> drwxr-xr-x  ralvaskills    v0.2.0   2026-05-18   md,yaml        ⭐ 18
> ```

### What this concept sacrifices
- **Subtlety.** The terminal block here does more work than in α or β. If it doesn't look great, it sinks the homepage.
- **Recruiter polish at the projects section.** Some non-technical recruiters may bounce off the `drwxr-xr-x` permissions string. Mitigation: keep the editorial blurb below the listing so the recruiter has a parseable fallback.
- **Reuse.** The terminal styling is now bound to one section's data shape. Changing what counts as a "project" later means re-engineering the layout.

### ASCII homepage wireframe
```
+------------------------------------------------------------------------------+
| ralvarez.dev                          projects   writing   now   uses   /    |
+------------------------------------------------------------------------------+
|                                                                              |
|  Ramon Alvarez                                                               |
|                                                                              |
|  Backend developer building CLI tools and developer tooling.                 |
|  Currently shipping rsk, a skill registry for Claude Code.                   |
|                                                                              |
|                                                                              |
|  Projects                                                                    |
|  ─────────                                                                   |
|                                                                              |
|  +-- terminal block -----------------------------------------------------+   |
|  |  $ ls -la ~/projects/                                                 |   |
|  |                                                                       |   |
|  |  drwxr-xr-x   rsk           v0.3.1   2026-05-22   go,cli        ⭐ 42 |   |
|  |  drwxr-xr-x   ralvaskills   v0.2.0   2026-05-18   md,yaml       ⭐ 18 |   |
|  +-----------------------------------------------------------------------+   |
|                                                                              |
|  rsk — A skill registry CLI for Claude Code. Caches, versions, and shares    |
|  reusable skills across machines.                       Read case study →   |
|                                                                              |
|  ralvaskills — Personal AI skills toolkit, curated skills and workflows.     |
|                                                         Read case study →   |
|                                                                              |
|                                                                              |
|  Now                                                                         |
|  ─────                                                                       |
|  Shipping rsk v1.0 — registry caching and worktree support.                  |
|                                                                              |
|  Recent activity                                                             |
|    2026-05-22  rsk           v0.3.1  patch release                           |
|    2026-05-18  ralvaskills   commit  add skill                               |
|    2026-05-10  rsk           v0.3.0  registry caching                        |
|                                                                              |
+------------------------------------------------------------------------------+
| email · github · linkedin · rss                                              |
+------------------------------------------------------------------------------+
```

---

## Picking

| Axis                             | α · Restrained | β · Punctuated | γ · Terminal Projects |
|----------------------------------|----------------|----------------|------------------------|
| Recruiter polish                 | ★★★            | ★★★            | ★★                     |
| Peer / dev signal                | ★★             | ★★★            | ★★★                    |
| Differentiation                  | ★              | ★★             | ★★★                    |
| Build complexity                 | low            | medium         | medium-high            |
| Mobile-friendly                  | yes            | yes            | needs care (the `ls` block scrolls horizontally on phones) |
| Risk of "design tic"             | low            | medium         | medium                 |
| Fits "minimal + polished" tone   | best           | well           | tension on the `ls` row |

### Recommendation

- Default pick: **β — Editorial Punctuated**. It's the balanced bet — clear dev signal, still recruiter-clean. The hero opens with terminal energy and the activity block closes with it; everything in between is calm editorial.
- Pick **α** if you want the safest possible launch and plan to add personality later.
- Pick **γ** if you want maximum memorability and you're willing to design the `ls -la` row carefully (mobile + non-technical readers).

Once you pick, this file becomes `concept.md` (the spec) and the other two
options are archived or deleted.
