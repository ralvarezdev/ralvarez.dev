---
name: identity
lang: Go
summary: >-
  Reusable Go module owning one bounded context: user accounts, sessions,
  TOTP/2FA, WebAuthn passkeys, RBAC, PostgreSQL FORCE RLS isolation, personal
  access tokens, service accounts, and OAuth 2.1 for MCP.
status: active
category: platform
tags: [go, postgresql, rls, webauthn, oauth2, rbac, hexagonal-architecture]
updated: 2026-12-29
github: https://github.com/ralvarez-go/identity
demo: https://id.ralva.dev
focus: In-process hexagonal auth library with post-quantum cookie splitting and RLS.
pinned: false
---

## The problem

Services that need authentication often end up either duplicating user and
session code across repositories or adding a network hop to a hosted identity
provider for every permission check.

## Approach

Packaged authentication as one vertical-slice Go library (`go.ralva.dev/identity/v3`)
with narrow domain ports and swappable adapters (`postgres`, `valkey`, `jwt`,
`argon2id`, `totp`, `webauthn`, `hibp`, `gin`, `otel`). Import direction and
crypto-library isolation are enforced by `internal/archtest`, and tenant
isolation is backed by transaction-local PostgreSQL `FORCE ROW LEVEL SECURITY`.

## What I wanted to learn

Keeping a reusable security-sensitive Go module strictly hexagonal while
supporting multi-tenant RLS, keyring-versioned secret rotation, and split-cookie
ML-DSA-65 tokens within browser cookie size limits.
