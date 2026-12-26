---
title: 'Site: redesign ThemePicker popover as two columns so all fonts fit'
priority: p1
section: ralvarez-dev
topics:
    - site
    - ui
    - layout
---
The single-column `70vh` popover (`src/components/ThemePicker.astro:143`) clips `Outfit + JetBrains Mono` and hides `JetBrains Mono` off-screen at `1440x900` with no scroll indicator, while covering the `RAMÓN ÁLVAREZ` headline.

Acceptance:
- Redesign as a two-column popover (Editor + Cinematic palettes left, Type pairings right) fitting all 10 palettes and 6 pairings at `1440x900` and `768x1024` without clipping or scrolling.
- Keep all 10 swatch chips visible (`sw=10/10`) and keyboard/ARIA menuitemradio navigation intact.

Source: [2026-12-26 visual and a11y review](../../reviews/2026-12-26-site-visual-and-a11y-review.md).
