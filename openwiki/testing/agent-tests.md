---
type: reference
title: Agent Tests
description: How tests are organized and run in this repository: `node --test` for `test/*.test.mjs` and Vitest for `*.spec.mjs`.
tags: [testing, vitest, node-test]
sources:
  - id: vitest
    resource: repo://vitest.config.mjs
  - id: pkg
    resource: repo://package.json
---

# Agent Tests

The earlier page described unit and integration tests for an Agent Manager and Task Scheduler; those components do not exist (see [Agent System](../architecture/agent-system.md)).

## Running

`npm test` runs `node --test test/*.test.mjs && vitest run` ([package.json](../../package.json)).

## Vitest ([vitest.config.mjs](../../vitest.config.mjs))

- Includes `test/**/*.spec.mjs` and `src/**/*.spec.mjs`; environment `node`; setup file `./test-support/memory-root.mjs`; `fileParallelism: false`; `testTimeout: 20000`.
- Env: `TR_PACKAGE_ROOT` defaults to `node_modules/total-recall-brain` (pinned dev dependency `3.52.20`), `TR_SECRETS_NO_KEYCHAIN=1`, `TR_ENV_FILE` points at a nonexistent file.

## Notable specs

- [mesh-fresh-process.spec.mjs](../../src/core/mesh-fresh-process.spec.mjs): from an empty cache, `resolveMeshNode`, `isSelfNode`, `meshStatus`, `getLeaderInfo` must see real status ([Mesh Status Reads](../architecture/mesh-status-reads.md)).
- [mesh-jobs.spec.mjs](../../src/core/mesh-jobs.spec.mjs): jobs and the self-backgrounding refusal ([Mesh Jobs](../concepts/mesh-jobs.md)).
- [host-runtime-shims.spec.mjs](../../src/core/host-runtime-shims.spec.mjs): the lazy `runtimeConfig` host shims.
- [mesh-registry.spec.mjs](../../src/core/mesh-registry.spec.mjs): the `mesh:mesh_node` registry ([Mesh Node Records](../concepts/node-records.md)).
- `test/*.test.mjs`: `capability`, `access-verify`, `grants-cli`, `home`, `home-views`, `host-runtime`, `manifest`, `mesh-files`, `self-node`; `test/control-server.spec.mjs` runs under Vitest.
