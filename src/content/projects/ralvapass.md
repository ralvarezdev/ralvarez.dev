---
name: ralvapass
lang: Go, TypeScript
summary: >-
  Self-hosted identity and access service owning user pools, sessions, personal
  access tokens, passkeys, JWKS, and RBAC over Connect, gRPC, and REST on one
  port.
status: active
category: platform
tags: [go, connectrpc, grpc, postgresql, nats, passkeys, rbac, react]
updated: 2026-12-26
source: private
demo: https://pass.ralva.dev
focus: Shared self-hosted identity, passkeys, PATs, JWKS, and RBAC across apps.
pinned: false
---

## The problem

Embedding an identity library in each personal app still duplicated user
schemas and login flows across deployments.

## Approach

Built a single Go service over PostgreSQL and NATS that serves Connect, gRPC,
and REST on one port, manages user pools, passkeys, PATs, and RBAC, and
publishes JWKS for downstream apps.

## What I wanted to learn

Running one shared authentication and token authority cleanly across multiple
self-hosted applications without duplicating account state.
