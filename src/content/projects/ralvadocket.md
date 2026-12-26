---
name: ralvadocket
lang: Go, TypeScript
summary: >-
  Self-hosted personal portal combining a read-only web view over git-tracked
  Markdown backlogs with a structured daily notes and reports module.
status: active
category: app
tags: [go, postgresql, sqlite, connectrpc, react, typescript, mcp]
updated: 2026-12-26
source: private
demo: https://docket.ralva.dev
focus: Unified web portal and remote MCP over git backlogs and daily notes.
pinned: false
---

## The problem

Per-item Markdown backlogs work well inside git repos, but reviewing work
across repositories and organizing daily notes benefits from one unified web
and MCP interface.

## Approach

Kept the server decoupled from local git checkouts: `ralvabacklog` pushes
backlog snapshots into one PostgreSQL schema while a second schema stores daily
notes, synced commits, and structured reports behind one sign-in and remote
MCP.

## What I wanted to learn

Running two persistence modes (disposable mirror index and authoritative store)
inside one self-hosted Go and React application.
