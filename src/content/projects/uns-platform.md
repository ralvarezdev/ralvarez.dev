---

name: uns-platform
lang: Go
summary: >-
  Distributed architecture with NATS for industrial telemetry, using hexagonal
  architecture. Consumes OPC UA, Modbus and MQTT, and exposes data through MCP,
  REST and gRPC.
status: archived
category: platform
tags: [nats, hexagonal-architecture, opc-ua, modbus, mqtt, mcp, rest, grpc]
updated: 2026-10-06
source: private
focus: "The degree thesis. The idea is explained here; the source is not public."
---

## The problem

Industrial telemetry sources speak different protocols (OPC UA, Modbus, MQTT) and need one decoupled backbone for downstream consumers (MCP, REST, gRPC).

## Approach

Hexagonal architecture over a NATS bus. OPC UA, Modbus, and MQTT come in; MCP, REST, and gRPC go out. The architectural idea is public here; the source code is private with no public repository or demo link.

## What I wanted to learn

Designing a distributed telemetry architecture with hexagonal boundaries around NATS and multiple industrial protocols.
