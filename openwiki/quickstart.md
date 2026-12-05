---
type: guide
title: Quickstart
description: Orientation to the tr-plugin-mesh repository (the Total Recall `mesh` plugin) and a map of this wiki.
tags: [getting-started, repository, navigation, mesh]
sources:
  - id: openwiki-source-082f920c502f6365eb5fbe9c
    resource: repo://capability/index.mjs
  - id: openwiki-source-6e6e0516c7e2cc93dd718b69
    resource: repo://cli.mjs
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
---

# Quickstart

`tr-plugin-mesh` (package version `0.3.9`, [package.json](../package.json); plugin id `mesh`, [plugin.json](../plugin.json)) is the Total Recall plugin for control-server (Headscale) mesh administration, Tailscale SSH and peer node discovery. Its owner CLI is `total-recall mesh` ([cli.mjs](../cli.mjs), [src/cli/mesh.mjs](../src/cli/mesh.mjs)).

## Repository structure

- `cli.mjs`: the single owner CLI entry (`run(argv)`); handles `file put`, `view`, `status`/`probe`, `nodes --json`, `server`, `grants`, `presence`, `dispatch`, `token`, then defers to `src/cli/mesh.mjs`.
- `capability/`: the host-free control-server brick (`createControlServer`, `createHeadscaleApi`, `buildMeshSshPolicy`), see [capability/index.mjs](../capability/index.mjs).
- `src/core/`: mesh status, node records, access, jobs, leader election, presence, enrollment.
- `src/cli/`: `mesh.mjs`, `server.mjs`, `grants.mjs`.
- `src/server/routes/`: HTTP routes (`/api/mesh/...`).
- `registry/`: the SSSS `mesh` registry extension and its lock.
- `skills/mesh/SKILL.md`: the plugin's agent-facing skill.
- `ui/`: the Home panel (`ui/home.js`) and UI chunks.
- `test/` (`*.test.mjs`, run by `node --test`) and `src/**/*.spec.mjs` (run by Vitest); see [Testing](testing/agent-tests.md).

## Wiki map

- Architecture: [Mesh System Architecture](architecture/mesh-system.md), [Mesh Status Reads](architecture/mesh-status-reads.md), [Agent System](architecture/agent-system.md) (index: [architecture](architecture/index.md))
- Concepts: [SSH Integration](concepts/ssh-integration.md), [Mesh Node Records](concepts/node-records.md), [Mesh Jobs](concepts/mesh-jobs.md), [Skills](concepts/skills.md) (index: [concepts](concepts/index.md))
- Workflows: [SSH Command Workflows](workflows/ssh-commands.md), [Agent Execution Workflow](workflows/agent-execution.md) (index: [workflows](workflows/index.md))
- Testing: [Tests](testing/agent-tests.md) (index: [testing](testing/index.md))

## First commands

```bash
total-recall mesh --help
total-recall mesh nodes --json
total-recall mesh exec <node> --timeout 300 <cmd>
```

Each of these starts a fresh process; see [Mesh Status Reads](architecture/mesh-status-reads.md) for why the status is awaited first.
