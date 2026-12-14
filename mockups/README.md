# mockups

Every design mockup for ralvarez.dev lives here. These are **illustrations of
intent, not content** — their copy is invented (26 fake projects, the wrong city,
an "open to work" badge). Copy always comes from `../docs/profile.md`; only the
layout comes from a mockup. Where they disagree, `profile.md` wins.

Working, runnable explorations are not mockups and live in `../prototypes/`
(tooling-integrated: `task prototypes:build`, `task prototypes:verify`).

## Layout

Each set is `mockups/<topic>/<YYYY-MM-DD>/`, named for the round's date, with an
`index.html` entry point inside the date folder. The topic's own `README.md`
sits one level up and maps its files.

```
mockups/
├── README.md
├── ui-proposals/
│   ├── README.md                 topic notes
│   └── 2026-05-24/               the chosen x-series round
│       ├── index.html            gallery (open this)
│       ├── x1.html … x9.html
│       ├── design-tokens.html
│       └── theme-switcher-demo.html
├── archive/
│   ├── README.md                 file map and supersession notes
│   └── 2026-05-24/               the superseded α/β/γ round
│       ├── index.html            gallery
│       ├── concepts.md, alpha.html, beta.html, gamma.html
│       └── variants/             the 19 a/b/g refinements + x2/x4/x6/x8
└── claude-design/
    └── 2026-10-07/               the Claude Design canvas
        ├── index.html            generated canvas viewer (gitignored)
        ├── handoff.md            the binding developer brief
        └── assets/canvas/        27 .dc.html boards + canvas.json
```

## Sets

| Topic | Date | What it is | Status |
|---|---|---|---|
| `ui-proposals` | 2026-05-24 | The five chosen x-series mockups (`x1`, `x3`, `x5`, `x7`, `x9`) plus `design-tokens.html` and `theme-switcher-demo.html`. Mapped to routes in `../docs/designs/2026-05-24-site-architecture.md`. | `shipped` |
| `archive` | 2026-05-24 | The superseded α/β/γ exploration: 3 full-page concepts and 19 refinements. Kept for design history. | `superseded` |
| `claude-design` | 2026-10-07 | The Claude Design canvas for the `feat/workspace` redesign: 27 boards plus notes. The binding spec is `handoff.md`. | `decided` |

Open the `index.html` in a date folder for that set. Each topic's `README.md`
maps its files; `archive/` must never be built from.

## `claude-design/2026-10-07/`

`handoff.md` is the developer brief. The canvas boards are unpacked under
`assets/canvas/` — 27 `.dc.html` files plus `canvas.json`, the same set the
original `ralvarez-dev-mockups.zip` carried. `index.html` was the bundled single-file viewer (16 MB); it is compressed
to a small gallery that links the shared extracted boards (`boards/` and
`assets/`) and remains **gitignored** because it is local viewer output.

New rounds use `_shared/v1/` (tokens, stock chrome, fonts, preview bar, verifier) and `mockups/.gitignore` ignores capture output.
