# Changelog

All notable changes to ralvarez.dev. Generated from the commit history
(`task changelog`); not edited by hand.

## Unreleased

### Changed

- The backlog is one file per item now: `docs/backlog/project.md` plus one file per item under `pending/`, `active/`, `done/` and `archive/`, with the item id in the filename. `docs-architect` 1.1.0 documents both layouts (this one and the list). Documentation only: no runtime change.

### Features

- **skills:** Guide the writing of the site's text without inventing it (6552686)
- **content:** Sync the allowed repos with GitHub, as a reviewed writer (f1b23d0)
- **content:** Lint the content files in the gate (d6dbac5)
- **content:** A draft flag that keeps unfinished content off the site (a0f83df)
- **content:** An allowlist of the repositories the site may list (da7bac1)
- **ci:** Fail the build on a confidentiality breach (761721b)
- **seo:** Favicon, social card, sitemap, robots, 404 and a link checker (2616288)
- **hud:** Close every route with the status bar nav (95b8fe5)
- **hud:** End every route with a shared status bar (ff8606a)
- **name:** Port the Signal particle field (b3d186e)
- **about:** Add an in memoriam block (8d0c451)
- **about:** Show the bus as ASCII or 3D (fe72822)
- **fx:** Add first-visit boot and name decode (0be956f)
- **console:** Add a site console with a play command (9fa1f8f)
- Bring about, now, projects and writing to the HUD style (75a6062)
- **home:** Restyle the sections below the scene to match it (2d5e16d)
- **home:** Open with the lidar scene instead of the text hero (fc0b246)
- **fx:** Pick wipe or glitch cut by navigation direction (b73fe26)
- Run route and palette transitions site-wide (7411e52)
- **about:** Add a facts section (6565a95)
- **lab:** Serve the scene lab in dev only (7ded002)
- **scenes:** Add the tmux session scene (db23321)
- **scenes:** Add the bus scene (30d28bd)
- **scenes:** Add the lidar scene (7e097b2)
- **fx:** Add hud and runtime components (26ea6b0)
- **fx:** Extract the prototype runtime into a shared kit (c5cbd50)
- Motion lab prototype for cyberpunk transitions (5e1d943)
- Give the name prototype presence and something to say (2cc54db)
- Five round-two prototypes, aimed at consistency and impact (d589e64)
- Seven cyberpunk HUD prototypes over one real dataset (82d9658)
- Thesis block diagram prototype, with a boot check (7046f0b)
- ASCII depth field prototype, with a mode toggle to judge it honestly (b355ac0)
- Three ASCII 3D figures behind one renderer (a85ae2a)
- Add three cinematic palettes, grouped separately from editor themes (3165a45)
- Add four self-contained animation prototypes for visual comparison (719f5be)
- Type scale, motion language, live readout, on-demand fonts (9cd4a0e)
- Rebuild home as editorial, add a geometry token layer (9fb9ab7)
- Build the writing routes (0cad737)
- Build the now route (f7a67a0)
- Build the home route (1dbf062)
- Add projects route, repo tooling, and contrast audit (774e049)
- Add theme layer and the about route (3b59de3)
- **ui:** Add token visualizer, 3-panel project matrix, and persistent theme switcher (f6ed3cb)
- **ui:** Provision comprehensive portfolio concept design specs and 26 high-fidelity HTML variants (aa48d5d)

### Fixes

- **test:** Type the project frontmatter in the allowlist tests (e497f30)
- **a11y:** Keep the console button off the status bar links and the filter outline (b198003)
- **scenes:** Lay out the bus controls and nodes on a phone, free the readout corners (591a1a9)
- **tokens:** Raise --danger contrast in Nord, Gruvbox and Monochrome (8edafc7)
- **bus:** Drop the scene numbering when embedded in a page (6f780f4)
- **fx:** Treat an empty ?freeze= as no freeze (9762398)
- **console:** Keep the dialog above the keyboard (63baadb)
- **fx:** Use the glitch cut when revisiting a page (2cbe44a)
- **content:** Replace unverified project claims with confirmed facts (4f3958c)
- **fx:** Stop the route and reduce controls binding to <html> (3e37795)
- Stop calling the degree graduated in the bio (7f51da1)
- Drop invented home and writing copy, follow featured order (60793ab)
- Make the glitch cut read as an effect, not a rendering bug (1f1c6a8)
- Emit the theme picker script once, not once per instance (081802b)

### Performance

- **fonts:** Serve the fonts from the site instead of Google Fonts (588ab40)

### Refactoring

- **styles:** Put line-heights on tokens and size scene titles in rem (1779ef4)
- **ui:** One section label and one set of link styles (50210b1)
- **ui:** One project order, one status chip, one tag chip (c6b137f)
- **styles:** Drop unused type classes and fix small layout bugs (3cd1f4a)
- **styles:** Centralise typography and plain-text comments (10c3b68)
- **fx:** Name the motion durations as tokens (12a1a27)
- **scenes:** Share mount helper and keys (9e5ac35)
- Make site.ts the single profile data module (b44fa42)
- **fx:** Single source for keys, attributes and ids (340cbe5)

### Style

- Make controls, chips and labels match across routes (dc63e41)
- Use --fg-muted for informative small text (eb63288)
- **hud:** Finish the skin (90fd1df)
- Strip decorative comment banners (48d18b5)

### Tests

- Keep site.ts in step with docs/profile.md (169986a)
- Cover the pure scene and data logic; split /play into one page per scene (edd316f)

### Documentation

- Update the roadmap status after the independent work (1f0916a)
- Add a roadmap of pending work (e03b83d)
- Note the Signal name scene and the status bar (dbe38e5)
- Record the HUD direction and the JS budget (3bfbf8f)
- Allow explaining the thesis idea, keep source private (b3ac79a)
- Repair README corruption and record shipped state (71a9c40)
- Reconcile site specs against profile (9b73cd8)
- **profile:** Add personal profile content for portfolio site (f7acad4)
- **site:** Optimize and stabilize final architectural route layout mapping (b87924d)
- **site:** Add comprehensive multi-page architecture blueprint for Astro portfolio (ed72b21)

### CI

- Let a project repository trigger the sync when it publishes a release (0d368c9)
- A daily workflow that syncs the allowed repos and opens a pull request (4e362d3)
- Run task verify on push and pull request (9272b01)

### Build

- Add serve, size and console verify tasks (d2f43a6)
- Scaffold Astro with strict TypeScript (22f2d8a)

### Chores

- **changelog:** Generate CHANGELOG.md from the commits with git-cliff (1b7bc86)
- **claude:** Check content and the profile after every edit (b5959a9)
- **ci:** Fail when the generated font stylesheets drift from their sources (820e12d)
- **tooling:** Add vitest and a per-route size report (3fee86b)
- Clear the type-check hints in prototypes and scripts (5f05b46)
- Pin pnpm to the version actually in use (52f5963)
- Normalize line endings to LF via .gitattributes (4c87c9d)
