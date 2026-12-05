---
type: concept
title: Mesh Node Records
description: The mesh:mesh_node SSSS document type, where records live, and how node ids drive the Remote link in the Home roster.
tags: [mesh, ssss, registry, nodes, ui]
sources:
  - id: registry
    resource: repo://registry/extensions/mesh.json
---

# Mesh Node Records

Source: [registry/extensions/mesh.json](../../registry/extensions/mesh.json), `registry/ssss-registry.lock.json`, `registry/examples/`, [ssss-kernel-bridge.mjs](../../src/core/ssss-kernel-bridge.mjs), [skills/mesh/SKILL.md](../../skills/mesh/SKILL.md), [ui/home.js](../../ui/home.js), [ui/chunks/node-roster.md](../../ui/chunks/node-roster.md).

## Registry

The `mesh` registry (extends `ssss`, version `1.1.0`) defines one document primitive, `mesh_node` (qualified `mesh:mesh_node`), stored at `system/mesh-nodes/<slug>.md` where the slug is the kebab-case hostname. Required: `type`, `title`, `description`, `timestamp`, `hostname`. Optional: `ip`, `lan_ip`, `brain_port`, `status`, `last_heartbeat`, `os`, `role`, `labels`, `capabilities`, `notes`, `transports`, `interfaces`, `io`, `access`. Validate with `total-recall ssss validate --file <doc> --extension registry/extensions/mesh.json`. Auth's `device:record` type is refused as unknown (see `registry/examples/device-invalid-not-mesh.md`).

Records live in the machine's global brain by default (`meshVaultRoot()` uses `globalBrainDir`, or `$AGENT_DIR/skills/total-recall/memory-vault` when `AGENT_DIR` is set); `--global` or `--project` selects one.

## Remote link in Home

`mesh nodes --json` reports `id` from the live mesh client. In the Machines roster each live node with a non-empty `id` shows a `Remote` link to `/remote/?node=<id>`. Recorded-only nodes or nodes without an id show none. Clicking calls the host's `host.navigate(href)` when provided; in a sandboxed panel (`origin === 'null'`) with no handoff it reports that Remote did not open and shows the address. The `node-roster` chunk declares `panel: network` and `data` including `nodes:/nodes/0/id`.

Related: [Mesh Status Reads](../architecture/mesh-status-reads.md), [Mesh System Architecture](../architecture/mesh-system.md).
