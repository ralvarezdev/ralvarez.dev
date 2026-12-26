---
name: ralvasend
lang: Go, TypeScript
summary: >-
  Self-hosted notification delivery service handling idempotent email and Web
  Push over Connect and gRPC with a transactional outbox.
status: active
category: platform
tags: [go, connectrpc, grpc, postgresql, nats, outbox, web-push]
updated: 2026-12-26
source: private
demo: https://send.ralva.dev
focus: Delivery-only idempotent email and Web Push backed by a transactional outbox.
pinned: false
---

## The problem

Re-implementing SMTP delivery, Web Push, retries, and idempotency inside every
app mixes delivery infrastructure with domain logic.

## Approach

Separated delivery from policy: calling apps decide when and what to notify,
while `ralvasend` handles idempotent email and Web Push delivery over Connect
and gRPC backed by PostgreSQL, an outbox, and optional NATS.

## What I wanted to learn

Enforcing a strict delivery-only service boundary with idempotent sends and
outbox-backed reliability across multiple callers.
