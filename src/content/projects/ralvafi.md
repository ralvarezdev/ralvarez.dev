---
name: ralvafi
lang: Go, TypeScript, Kotlin
summary: >-
  Self-hosted personal finance application with a Go hexagonal/DDD backend
  (REST, gRPC, MCP), embedded React/TypeScript web UI, Android client, and CLI.
status: active
category: app
tags: [go, postgresql, nats, grpc, react, typescript, kotlin, mcp]
updated: 2026-12-26
source: private
demo: https://fi.ralva.dev
focus: Self-hosted personal finance across REST, gRPC, embedded web UI, Android, and MCP.
pinned: false
---

## The problem

Personal finance tools rarely combine self-hosted ownership, multi-currency
tracking, and structured access for both a web UI and AI agents.

## Approach

Organized the Go backend into bounded contexts over PostgreSQL and NATS,
embedded the compiled React/TypeScript SPA into the server binary for
single-process deployment, and exposed an MCP server alongside the API and CLI.

## What I wanted to learn

Designing a multi-context hexagonal/DDD Go service that embeds its frontend and
shares one domain core across REST, gRPC, CLI, mobile, and MCP.
