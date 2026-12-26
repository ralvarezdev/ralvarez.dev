---
name: ralvabacklog
cli: rbg
lang: Go
summary: >-
  CLI (`rbg`) and local stdio MCP server for managing per-item Markdown
  backlogs stored directly in git.
status: active
category: tooling
tags: [go, cli, cobra, bubbletea, sqlite, mcp, git]
updated: 2026-12-26
source: private
focus: Git-native per-item Markdown backlog CLI and local stdio MCP write path.
pinned: false
---

## The problem

Flat backlog markdown files drift and collide across branches, while issue
trackers move task state out of the repository.

## Approach

Modeled each item as one Markdown file whose directory encodes its state
(`pending`, `active`, `done`), derived timestamps from git, and funneled edits
through one Go CLI and local MCP write path.

## What I wanted to learn

Building a git-native backlog workflow with a single write path shared between
a Cobra/BubbleTea CLI, an MCP server, and downstream portal snapshots.
