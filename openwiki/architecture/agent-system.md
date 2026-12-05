---
type: architecture
title: Agent System
description: What this repository provides for agents; the earlier Agent Manager, Scheduler and State Store description is not supported by the source.
tags: [architecture, agent, presence, dispatch]
sources:
  - id: presence
    resource: repo://src/core/presence.mjs
  - id: skill
    resource: repo://skills/mesh/SKILL.md
---

# Agent System

The earlier page described an Agent Manager, Communication Layer, Task Scheduler and State Store cited to `src/agent/*.ts`. None of those files or components exist in this repository, so that description is withdrawn.

## What the source provides to agents

- The `mesh` skill ([skills/mesh/SKILL.md](../../skills/mesh/SKILL.md)): by default an agent on any enrolled machine reaches every other enrolled machine through Total Recall auth and mesh; `total-recall mesh access verify --all-pairs` proves it.
- Presence and dispatch ([src/core/presence.mjs](../../src/core/presence.mjs)): `getMeshPresence()` collects the local presence and each online peer's `/api/mesh/presence/local` record (valid only if `node_id` and `mesh_ip` match and the timestamp is within 60 s past / 5 s future); `dispatchMesh({ command, target })` runs a command (max 16 384 chars) locally (30 s kill timer, 262 144 chars of output kept) or on a peer via `execMeshCommand`. Notification delivery is refused (`operator-alerts` owns it). CLI: `total-recall mesh presence`, `total-recall mesh dispatch --json-body '<JSON>'`.
- Leader election ([leader-election.mjs](../../src/core/leader-election.mjs)): the online node with the lowest mesh IP, unless pinned by `TR_LEADER_IP`/`TR_LEADER_PORT` or `mesh leader-pin <ip> [--port <n>]`.

See [Mesh Status Reads](mesh-status-reads.md), [Mesh System Architecture](mesh-system.md).
