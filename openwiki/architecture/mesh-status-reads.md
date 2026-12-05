---
type: architecture
title: Mesh Status Reads
description: How the plugin reads Tailscale status asynchronously and why every fresh process awaits ensureMeshStatus before using the synchronous getters.
tags: [mesh, status, tailscale, cache, leader]
sources:
  - id: src-mesh
    resource: repo://src/core/mesh.mjs
---

# Mesh Status Reads

Source: [src/core/mesh.mjs](../../src/core/mesh.mjs) (`refreshMeshStatus`, `readMeshStatus`, `ensureMeshStatus`, `clearMeshStatusCache`), [mesh-fresh-process.spec.mjs](../../src/core/mesh-fresh-process.spec.mjs).

## Behavior

- `refreshMeshStatus()` runs `tailscale status --json` through `execFile` (binary from `resolveTailscaleBinary()`, timeout `STATUS_TIMEOUT_MS`, `maxBuffer` 2 MiB). Concurrent calls share one pending read. On error, empty output or invalid JSON it logs `Could not read mesh status: ...` and resolves the last cached value. The old blocking `spawnSync` read is gone.
- `readMeshStatus()` (behind the synchronous getters `isMeshAvailable`, `getMeshPeers`, `getMeshSelf`) never blocks: it starts a background refresh when the cache is empty or older than `CACHE_MS` (2 000 ms) and returns what is cached.
- Consequence: in a fresh process the first synchronous read is `null`, so the mesh looked unavailable and this machine looked like an offline, vault-only node.
- `ensureMeshStatus()` fixes that for async callers: if nothing has been read it awaits a real read; with a warm cache it returns at once and refreshes in the background.
- `clearMeshStatusCache()` also clears the pending read.

## Callers that await it

- CLI: `meshCli` awaits it for `doctor`, `diagnostics`, `nodes`, `ssh`, `exec`, `job`, `access`, `leader`, `ping`, `latency` (`LIVE_STATUS_COMMANDS`, [src/cli/mesh.mjs](../../src/cli/mesh.mjs)).
- Core: `resolveMeshNode` and `ensureMeshNodeEntities` (unless nodes/peers are injected), `patchOwnMeshNode`, `getLeaderInfo` ([leader-election.mjs](../../src/core/leader-election.mjs); a fresh daemon otherwise saw an empty mesh and declared itself follower), `getMeshPresence`, `meshStatus` (after clearing the cache), `syncAccessFromPeers`, `verifyMeshAccess`, `listPeerPlugins`, `fetchPeerBundle`.
- HTTP: a `router.use('/api/mesh', ...)` middleware in [routes/mesh.mjs](../../src/server/routes/mesh.mjs) awaits it before every `/api/mesh` handler; failures are swallowed so handlers report what they observe.

## Node identity

`normalizeNode` now carries `id` (Tailscale `ID`, or `null`); enriched nodes expose `id`, which the Home roster uses for the Remote link ([Mesh Node Records](../concepts/node-records.md)).

## Dispatch

`dispatchMesh` resolves its target with `resolveMeshNode` (any name `mesh nodes` prints; a name shared by two machines is refused) and runs locally when the target is `local`, this node's id, or `isSelfNode(node)` ([presence.mjs](../../src/core/presence.mjs)). It no longer matches `getMeshPeers` hostname/IP only and no longer throws `Unknown mesh target`.
