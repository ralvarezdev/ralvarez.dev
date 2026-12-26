---
name: ralvagym
lang: Go, TypeScript, Kotlin
summary: >-
  Self-hosted workout and recovery tracker with a Go backend, web and Android
  clients, and MCP tools for structured logging and training trend analysis.
status: active
category: app
tags: [go, postgresql, sqlc, grpc, react, typescript, kotlin, mcp]
updated: 2026-12-26
source: private
demo: https://gym.ralva.dev
focus: Structured workout logging over MCP and deterministic training trend analytics.
pinned: false
---

## The problem

Logging gym sessions mid-workout adds friction when forms are slow, while
free-text notes make it hard to track volume, plateaus, and progressive
overload reliably.

## Approach

Paired a hexagonal Go API (PostgreSQL, SQLc, REST, gRPC) with MCP tools that
accept validated structured JSON instead of parsing free text, plus a pure
analytics layer that reports sample size and low-confidence flags.

## What I wanted to learn

Combining agent-assisted structured input over MCP with deterministic training
analytics in a self-hosted Go, React, and Android stack.
