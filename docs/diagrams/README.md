---
title: Architecture Diagrams
status: active
date: 2026-12-29
---

# Architecture Diagrams

Standalone D2 architecture diagrams rendered to committed SVGs via `task docs:diagrams` (`elk` layout engine). Edit the `.d2` sources, never the rendered `.svg` files.

| Source | Artifact | What it shows |
| --- | --- | --- |
| [site-architecture.d2](site-architecture.d2) | [site-architecture.svg](site-architecture.svg) | Content/style sources through Astro 7 static build, 12-gate verify + Playwright audit, and dual-Worker Cloudflare deploy |
| [fx-and-theme-pipeline.d2](fx-and-theme-pipeline.d2) | [fx-and-theme-pipeline.svg](fx-and-theme-pipeline.svg) | Pre-paint `is:inline` guard, CSS tokens/fonts, shared `src/lib/fx/` kernel, and Canvas/SVG/picker/console surfaces |
| [content-and-guardrails.d2](content-and-guardrails.d2) | [content-and-guardrails.svg](content-and-guardrails.svg) | Profile-first authoring workflow, typed projections, and automated confidentiality/parity/link/contrast guardrails |
