---
name: repo-expert
description: >-
  Use this skill when you need to understand codebase architecture, file
  structure, and runtime topology. MANDATORY: You MUST read the full SKILL.md
  file before executing.
repo_scoped: true
repository_id: "tr-plugin-mesh"
generated_at: 2026-10-26T01:58:55.704Z
generated_from: tr-plugin-mesh
---

# tr-plugin-mesh — Codebase Architecture

> Headscale and Tailscale SSH control-server mesh administration and node discovery

> **Auto-generated** by `npx total-recall skill generate-expert`. Regenerate anytime to stay current.

## Stack

- **Languages**: JavaScript (89 files), Markdown (12 files)
- **Frameworks**: Express
- **Tests**: Vitest
- **Module system**: module
- **Package manager**: npm

## Directory Structure

```
capability/  (3 items)
docs/
  projects/
    in-progress/  (1 items)
src/
  cli/  (6 items)
  core/  (55 items)
  server/
    routes/  (9 items)
test/  (8 items)
test-support/  (1 items)
ui/  (5 items)
```

## CLI Commands

4 commands in `src/cli/`:

| Command | File | Description |
|---------|------|-------------|
| agent-dir | agent-dir.mjs |  |
| grants | grants.mjs | `mesh grants` — which enrolled machines may read which secre |
| mesh | mesh.mjs | total-recall mesh — control-server (headscale) mesh administ |
| server | server.mjs |  |

## API Routes

4 route modules in `src/server/routes/`:

### headscale (7 endpoints)

- `GET /api/headscale/node`
- `DELETE /api/headscale/node/:id`
- `GET /api/headscale/preauthkey`
- `POST /api/headscale/preauthkey`
- `GET /api/headscale/user`
- `GET /api/headscale/policy`
- `PUT /api/headscale/policy`

### mesh-presence (4 endpoints)

- `GET /api/mesh/presence`
- `GET /api/mesh/presence/local`
- `POST /api/mesh/presence/resolve`
- `POST /api/mesh/dispatch`

### mesh (20 endpoints)

- `GET /api/mesh/leader`
- `GET /api/mesh/nodes`
- `POST /api/mesh/access`
- `GET /api/mesh/access/proposals`
- `POST /api/mesh/access/import`
- `GET /api/mesh/enrollment`
- `POST /api/mesh/enroll`
- `POST /api/mesh/preauthkey`
- `POST /api/mesh/register-node`
- `POST /api/mesh/watch`

### plugins-mesh (4 endpoints)

- `GET /api/mesh/plugins/installed`
- `GET /api/mesh/plugins`
- `GET /api/mesh/plugins/:id/bundle`
- `GET /api/public/plugins/:id/bundle`

## Core Modules

32 modules in `src/core/`:

- **config**
- **credentials** — exports: verifyCredential, saveCredential
- **device-io** — exports: buildIoProfileFromSignals, uiHintsFromIo, detectDeviceIo, mergeIoProfiles
- **frontmatter**
- **headscale-client** — exports: headscaleUrlFromEnv, findHeadscaleKeyMeta, resolveHeadscaleConfig, describeHeadscaleAvailability, headscaleFetch, resolveHeadscaleUser, createHeadscalePreAuthKey, getHeadscalePolicy
- **lan-discovery** — exports: parseArpTable, discoverLanHosts, probeLanBrains, discoverLanSnapshot, lanHostnameFromIp, registerLanMeshNodes
- **leader-election** — exports: leaderPin, getLeaderInfo, isLeader, tryAcquireLease, renewLease, releaseLease
- **logger**
- **mesh-access-sync** — exports: remoteNodeDocsCommand, parseRemoteNodeDocs, planAccessFromPeerDocs, syncAccessFromPeers
- **mesh-access-verify** — exports: verifyMeshAccess
- **mesh-access** — exports: parseSshConfig, readSshConfig, sshConfigMatchScore, findSshConfigEntryForNode, accessFromSshConfigEntry, classifyTailscaleVariant, meshSshFromVariant, resolveNodeAccess
- **mesh-activity** — exports: getLocalIdleSeconds, detectActiveSurface, getLocalPresence, resolveActiveDevice
- **mesh-auth** — exports: normalizeRemoteAddress, isMeshOrLoopbackAddress, getMeshSyncToken, getMeshSyncAuthorization, requireMeshSyncAuth
- **mesh-discover** — exports: candidateUsers, localPrivateKeys, classifyProbeFailure, probeLogin, discoverNodeAccess
- **mesh-enroll** — exports: resetAutoEnrollThrottle, supportsTailscaleSsh, readTailscaleStatus, readTailscalePrefs, resolveLoginServer, getEnrollmentStatus, autoEnrollEnabled, buildUpArgs
- **mesh-files** — exports: putMeshFile
- **mesh-identity** — exports: resetIdentityCache, shortNodeName, parseWhois, identifyCaller, policyPath, loadPolicy, isKeyAllowed, allowedKeys
- **mesh-late-bind** — exports: startMeshBindWatch
- **mesh** — exports: normalizeHostname, meshNodeDocSlug, meshNodeKey, clearMeshStatusCache, isMeshAvailable, getMeshSelf, getMeshIp, getMeshHostname
- **meta-harness**
- **network-interfaces** — exports: classifyInterfaceKind, isLanIpv4, isOverlayIpv4, listLocalInterfaces, summarizeInterfacesForEntity, listLocalLanCidrs
- **plugin-distribution**
- **plugin-peers** — exports: meshPeerUrl, listPeerPlugins, parsePeerSource, fetchPeerBundle
- **presence** — exports: getMeshPresence, dispatchMesh
- **registration-watch** — exports: resolveLogSource, latestAuthId, getWatchStatus, clearWatchResult, stopWatch, startWatch
- **screen-view** — exports: meshDeclarations, parseCliObject, readMeshView
- **ssss-kernel-bridge**
- **ssss-operation-service**
- **status** — exports: meshStatus
- **tailscale-cli** — exports: resolveTailscaleBinary, hasTailscaleDaemon
- **throttled-fetch**
- **vfs-documents**

## Agent Skills

- **project-management**: Manage five-file project docs, trackers, GitHub issues and reviews.
- **total-recall**: Operate Total Recall memory, instructions, plugin discovery and runtime; route auth/secrets, OpenWiki, CRM and mesh work to their owning plugins.

## Config Files

- **package.json scripts**: test
- vitest.config.mjs
- .env.example
- AGENTS.md
- CLAUDE.md
- INSTRUCTIONS.md
