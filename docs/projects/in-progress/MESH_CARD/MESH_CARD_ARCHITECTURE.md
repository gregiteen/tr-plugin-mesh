# MESH_CARD — Technical Architecture

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`
> **PRD Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_PRD.md`

---

## Plugin interface policy (2026-12-07)

Plugin Homes ARE the VibeBrain Remote interfaces. A plugin Home is the root `DESIGN.md`, the owner Home and panel (`ui/home.js`, `ui/panel.js`), and the composable SSSS UI blocks (`ui/chunks/*.md`). Plugin cards are NEVER customized: this project keeps no `ui/card.js`, no `<tr-mesh-card>` element and no `--face-*` token block. The tokens live in the root `DESIGN.md`. Audit 2026-12-07 against the source: `ui/` holds only `home.js`, `panel.js`, `chunks/`, `LOGO.md` and `logo.svg`, and no card source exists. Every card task or spec below is retired as superseded by the Home and SSSS blocks. Historical rows stay as history. CLI, Auth, Home, SSSS block, test and daemon work stays in force.

## VibeBrain Remote W6

Mesh owns a locked SSSS registry for the node type only: registry `mesh`, primitive `mesh_node`, qualified type `mesh:mesh_node`, with the universal fields `type`, `title`, `description` and `timestamp` and `hostname` required. Stored documents keep `type: mesh_node`, which resolves to the qualified type. Auth ships `device:record` (coordinator correction, 2026-12-02). The existing node write paths use the SSSS package engine with that registry because the pinned host bridge has a colliding `mesh_node` placeholder. Existing frontmatter names and the canonical vault paths apply. The node roster reads the stable ID from live mesh status and uses it as the `node` query parameter. The dashboard must provide a navigation handoff for sandboxed panels.

Remote handoff. The roster link keeps its `href` and `target="_top"`, so it works wherever the Home is not sandboxed. When the host bridge exposes `host.navigate(path)`, the link calls it with `/remote/?node=<id>` and reports a rejected promise in the status region. The host validates the path; Mesh sends no other address. In an opaque-origin panel with no `host.navigate`, the click is cancelled and the status region states the refusal and the address. Mesh never widens its own sandbox.

Write path. `processViaPackageKernel` in Mesh applies the host's protocol-path rule, `prepareEnvelopeForKernel` and `mapTrPrincipal`, then commits through the Mesh registry engine. The host's `audit.jsonl` line is written only by the host bridge; it returns when the host accepts a plugin registry in place of its `mesh_node` placeholder.

## 1. System Overview
Retired 2026-12-07: the `<tr-mesh-card>` custom element, its `--face-*` token block and the Screen Routing below as card screens. The native Home (`ui/home.js`) loads the same five fleet views through the authenticated command bridge. The diagram and section 2 record history only.

```mermaid
flowchart TD
  Host["Dashboard Host"] --> Card["tr-mesh-card Custom Element"]
  Card --> ScreenManager["Screen Manager (Fleet, Nodes, Probes, Grants, Leader)"]
  ScreenManager --> HostBridge["host.run('status' | 'nodes' | 'ping' | 'leader')"]
  HostBridge --> MeshCLI["Mesh Plugin CLI Runtime"]
  MeshCLI --> Headscale["Headscale Control Server API"]
  Headscale --> Topology["Mesh Topology & Heartbeat Telemetry"]
  Topology --> SafeRenderer["Sanitized Renderer (Fail-Closed State)"]
  SafeRenderer --> ShadowDOM["Shadow DOM Presentation Layer"]
```

## 2. Design Tokens & Styling Architecture (retired card palette, history only)
The retired card implemented this palette. Use the root `DESIGN.md` instead:

```css
:host {
  --face-bg: #041019;
  --face-bg-subtle: #092032;
  --face-bg-surface: #02090f;
  --face-accent: #06b6d4;
  --face-accent-hover: #22d3ee;
  --face-accent-glow: rgba(6, 182, 212, 0.25);
  --face-border-subtle: rgba(6, 182, 212, 0.3);
  --face-text: #ecfeff;
  --face-text-muted: #a5f3fc;
  --face-text-heading: #cffafe;
  --face-ok: #10b981;
  --face-warn: #f59e0b;
  --face-danger: #ef4444;
}
```

Host tokens `--text-primary` and `--border` override default face variables when present in the parent application context.

## 3. Screen Routing
- **Fleet**: High-level network status, total active peers, and leader hostname.
- **Nodes**: Connected machine inventory, WireGuard IPs, OS platforms, and online states.
- **Latency & Probes**: Round-trip ping telemetry and reachable network routes.
- **Access Grants**: Granular node-to-node routing permissions and subnet access policies.
- **Leader Status**: Cluster coordination lease details and active coordinator identity.

## 4. Trust Boundaries & Invariants
- Mesh commands timeout safely after bounded intervals.
- The Home never executes unverified remote code.
- Remote machines are reached strictly via the validated mesh transport layer.

---

## Workstream: node resolution (`NODE_RESOLUTION`, 2026-11-02)

### One resolver, three layers
```mermaid
flowchart TD
  Callers["exec · ssh · access · access discover · ping · file put · dispatch · PUT access route"] --> Resolve["resolveMeshNode(target, {vaultRoot, brainDir})  async"]
  Resolve --> Local["matchMeshNode(target, listEnrichedMeshNodes())"]
  Local -- hit --> Node["enriched node (self flag kept)"]
  Local -- miss --> Registry["Headscale /api/v1/node (auth plugin, in-process)"]
  Registry --> Again["matchMeshNode(target, nodes, registry)"]
  Again -- hit --> Node
  Again -- miss --> NotFound["Error MESH_NODE_NOT_FOUND (+ why the registry could not be read)"]
  Node --> SelfGuard["isSelfNode → refuse exec/ssh into this machine"]
```

- **`matchMeshNode(target, nodes, registry)`** — pure, synchronous. Joins each registry entry to an enriched node by a shared address; unjoined entries become registry-only nodes (`registry_only: true`, addresses, `online`, `registry_id`, no access). Each candidate carries its identities: addresses (Tailscale `ip` and `ips`, `lan_ip`, registry `ipAddresses`), names (`hostname` = DNSName, `os_hostname` = Tailscale `HostName`, entity `title`, registry `name`/`givenName`), keys (`meshNodeKey` of each name) and the registry `id`.
- **Precedence tiers:** exact address → exact whole name (case-insensitive, trailing dot ignored) → key (first DNS label, slugged; skipped for address-shaped input) → registry id. The first tier with a match decides.
- **Ambiguity:** within the deciding tier, vault-only records are dropped when a live or registry candidate also matches (a freed address is reused by Headscale, so a stale record at that address belongs to a previous machine). If more than one distinct machine remains, throw `MESH_NODE_AMBIGUOUS` naming each.
- **`resolveMeshNode(target, options)`** — async wrapper: local match first; registry only on a miss (`options.fetchRegistry` injectable for tests). Throws coded errors, so every caller reports the same message.
- **`findMeshNode(target, vaultRoot, registry)`** — kept as the synchronous form for callers that already hold a registry; it now delegates to `matchMeshNode`.
- **Node shape:** `normalizeNode` adds `os_hostname` and `ips`; `enrichPeerWithEntity` carries them. `hostname` keeps meaning the DNSName, so entity keys, `isSelfNode` and ssh targets are unchanged.

### Invariants
- `isSelfNode` is untouched and runs after resolution in `exec` and `ssh`; resolution never strips the `self` flag.
- The registry is never required for a name the local daemon or vault already knows.
- No device names, tailnet domains or address ranges in product code; fixtures use `example.test`.

## Mesh CLI and transport acceptance — 2026-11-05

Use owner resolution to establish a unique target before SSH, authenticated remote execution or grant changes. Record authorization separately from network and execution. Resolve control keys through Auth and never forward them into Home output. Keep the declared helper capability portable with caller-provided settings and transport. Apply writes through the owning mesh/native state path.

## ME-UI · Mesh Home and SSSS operation blocks

The owner Home reuses the five existing fleet views and loads `status`, `nodes`, `leader`, and `token-status` through the authenticated command bridge. `token-status` and `token status` use the same shared Auth metadata. The Home command returns presence only. The Auth credential panel remains a separate interface.

Use the existing per-view reads, reachability ladder, placement matrix, and explicit mutation controls. Load `doctor` from the fleet verification button and preserve pending, unavailable, and recorded states. The enrollment key command stays terminal-only and declares sensitive output. The root `DESIGN.md` defines the Home and SSSS block tokens.

## Focused operator blocks — 2026-11-08

Store focused SSSS blocks in `ui/chunks` and reuse the owner commands, selected-brain access policy and existing design. Bind only verified output pointers. Keep privileged and sensitive controls behind existing safeguards.

## Local quick-start evidence — 2026-11-21

The README describes the existing owner CLI at [the command entry](../../../../src/cli/mesh.mjs#L42). Evidence is kept separately so the same verified capture and its boundary can be shared by all five project documents. See [Local quick-start evidence](evidence/local-quick-start.md).

## Command budgets and dispatch resolution — 2026-11-29 (`COMMAND_BUDGETS`)

The core runner stops a plugin command at its declared `timeout_ms` (default 30 s, maximum 600 s). A command's declaration must exceed the work it bounds itself, so the command's own timer fails first, with its own message.

| Subcommand | Own bound | Declared `timeout_ms` |
|---|---|---|
| `exec` | 60 s default, `--timeout` up to 590 s | 600 000 |
| `doctor` | one concurrent 15 s probe round | 60 000 |
| `ping` | 6 s per peer in sequence | 120 000 |
| `file` | 20 s transfer + resolution | 60 000 |
| `dispatch` | 10 s presence + 60 s exec | 120 000 |

`dispatchMesh` calls `resolveMeshNode` for any target other than `local`, and runs locally when `isSelfNode` says the node is this machine.

Jobs (CB-105): `--detach` writes the command to `~/.local/state/total-recall/mesh-jobs/<id>.sh` on the node and starts it under `setsid` (or `nohup` where `setsid` is absent) outside the ssh session, with output in `<id>.log` and the exit status in `<id>.exit`. The id is generated locally and validated (`[A-Za-z0-9-]`) before it reaches a remote shell. `mesh job` reads those files; `--wait` polls every 5 s up to 570 s, inside the runner's 600 s. `execMeshCommand` refuses self-backgrounding (CB-106); the job launcher is the one internal caller allowed to background, through an option the CLI never exposes.

## Host config startup bindings — 2026-12-03 (`HOST_CONFIG_STARTUP`)

Mesh config will hold the imported host namespace without reading its properties during module evaluation. It exposes a default, allowlisted proxy for `brainDir`, `globalBrainDir`, and `port`; call sites access the proxy only when the runtime value is needed. Secret names and all unrelated host configuration are excluded. The proxy is not a general namespace escape hatch.

Sibling host-runtime shims retain their public function surfaces through forwarding wrappers that read the host namespace only when called. Object-valued logger access is forwarded lazily. The `_shared` brain directory is exposed by a getter function so route handlers resolve it on request. The default frontmatter export is a forwarding function. `ssss-kernel-bridge` also resolves its host operations at operation time rather than destructuring on import.

Mesh credentials stay in `src/core/credentials.mjs`, `src/core/mesh-auth.mjs`, and `src/core/headscale-client.mjs`, which obtain credential operations from the installed Auth plugin only when a credential operation runs. No config or shim is permitted to expose provider key/token values.

## Owner CLI startup regression — 2026-12-04 (`CLI_STARTUP`)

Based on audit finding CLI-101 and PRD requirements CLI-FR-1 through CLI-FR-4.

`cli.mjs` imports the default `runtimeConfig` Proxy from `src/core/config.mjs`. The three existing consumers access `runtimeConfig.brainDir` at their use sites: the `grants` handler, token status handler, and token set handler. The module must not capture the property at top level, because that would move the host namespace read back into startup evaluation.

The regression uses the real owner entry module, calls its existing `run` export with the same argument shape used by the plugin runner for help, and asserts that help completes successfully. The focused owner smoke also runs the linked `total-recall mesh --help` command, which exercises plugin loading and argument dispatch as installed. Help has no peer or state side effects.

## Local node reported offline — 2026-12-04 (`MESH_SELF`)

Based on audit findings SELF-101 and SELF-102 and PRD requirements SELF-FR-1 through SELF-FR-5.

`src/core/mesh.mjs` reads Tailscale status asynchronously (`refreshMeshStatus`, `execFile` with one shared in-flight promise) so long-running servers never block on a slow client. The synchronous getters (`getMeshPeers`, `getMeshSelf`, `isMeshAvailable`, `listEnrichedMeshNodes`) keep their signatures and return the cache. `ensureMeshStatus()` is the one async readiness point: with an empty cache it awaits a real read; with a warm cache it returns at once and refreshes in the background.

Every async entry point that a fresh process reaches awaits `ensureMeshStatus()` before using a synchronous getter: `resolveMeshNode`, `ensureMeshNodeEntities`, `patchOwnMeshNode`, `meshStatus` (after clearing the cache), `getMeshPresence`, `verifyMeshAccess`, `syncAccessFromPeers`, `listPeerPlugins`, `fetchPeerBundle`, `getLeaderInfo` and `isLeader`. The CLI awaits it for the commands that read live peers or this machine's identity (`LIVE_STATUS_COMMANDS`), and the `/api/mesh` router awaits it as middleware. A failed read keeps the last observation and leaves the mesh unavailable; it never invents a node.
