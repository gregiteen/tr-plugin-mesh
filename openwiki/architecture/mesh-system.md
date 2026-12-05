---
type: architecture
title: Mesh System Architecture
description: How the mesh plugin is laid out: owner CLI, core modules, HTTP routes, the host-free control-server capability and the Total Recall host bridge.
tags: [mesh, architecture, plugin]
sources:
  - id: openwiki-source-082f920c502f6365eb5fbe9c
    resource: repo://capability/index.mjs
  - id: openwiki-source-4fac6d67bc4ae44403aedb90
    resource: repo://plugin.json
  - id: openwiki-source-649d3a2ab3f5d5a2809d03a5
    resource: repo://src/host-runtime.mjs
---

# Mesh System Architecture

The earlier version of this page described a generic message-routing framework with a `MeshPlugin` class; no such API exists in the source. What the code shows:

## Layers

| Layer | Files | Role |
| --- | --- | --- |
| Owner CLI | [cli.mjs](../../cli.mjs), [src/cli/mesh.mjs](../../src/cli/mesh.mjs) | `total-recall mesh <command>`; `cli.mjs` handles `file put`, `view`, `status`, `probe`, `nodes --json`, `server`, `grants`, `presence`, `dispatch`, `token`; everything else goes to `meshCli`. |
| Core | [src/core/mesh.mjs](../../src/core/mesh.mjs) | Tailscale status reads, node enrichment, `execMeshCommand`, jobs, self detection. |
| Access and leader | `mesh-access*.mjs`, [leader-election.mjs](../../src/core/leader-election.mjs) | Recorded SSH access; lowest-mesh-IP leader election with `FAILOVER_BOUND_MS = 12_000`. |
| Presence | [presence.mjs](../../src/core/presence.mjs) | `getMeshPresence`, `dispatchMesh`. |
| HTTP | [src/server/routes/mesh.mjs](../../src/server/routes/mesh.mjs) and siblings | `/api/mesh/...` routes. |
| Capability | [capability/index.mjs](../../capability/index.mjs) | Host-free control-server brick: `createControlServer({ target })` gives `provision`, `update`, `installConsole`, `updateConsole`; also exports `meshTargetOf`, `sshExec`, `createHeadscaleApi`, `buildMeshSshPolicy`. |

## Host runtime bridge

The plugin borrows Total Recall modules through [src/host-runtime.mjs](../../src/host-runtime.mjs): `importHostModule(relative)` requires `TR_PACKAGE_ROOT` to be an absolute path and `relative` to match `src/(core|cli|server)/...mjs` with no `..`; otherwise it throws `Explicit valid Total Recall host runtime required`.

### Lazy config

[src/core/config.mjs](../../src/core/config.mjs) no longer re-exports named host bindings (`brainDir`, `port`, ...). It default-exports `runtimeConfig`, a `Proxy` that reads only `brainDir`, `globalBrainDir` and `port` from the host module at access time. This avoids a temporal-dead-zone error in circular ESM startup. Callers use `runtimeConfig.brainDir`, not `import { brainDir }` (see [cli.mjs](../../cli.mjs), [status.mjs](../../src/core/status.mjs)); routes use `getBrainDir()` from [routes/_shared.mjs](../../src/server/routes/_shared.mjs).

### SSSS kernel bridge

[src/core/ssss-kernel-bridge.mjs](../../src/core/ssss-kernel-bridge.mjs) now builds its own engine from the package's `registry/` (`loadRegistries`, `verifyRegistryLock`; a lock mismatch throws at import) rather than re-exporting the host bridge, because the host registers a generic `mesh_node` and refuses a second definition. It keeps the host's protocol-path rule (admin or system role required), envelope preparation and principal mapping. See [Mesh Node Records](../concepts/node-records.md).

## Related

- [Mesh Status Reads](mesh-status-reads.md)
- [Mesh Jobs](../concepts/mesh-jobs.md)
- [SSH Integration](../concepts/ssh-integration.md)
- [Quickstart](../quickstart.md)
