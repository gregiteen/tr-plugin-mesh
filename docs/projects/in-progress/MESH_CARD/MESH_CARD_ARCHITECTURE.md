# MESH_CARD — Technical Architecture

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`
> **PRD Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_PRD.md`

---

## 1. System Overview
`<tr-mesh-card>` encapsulates mesh network administration and node presence monitoring inside Shadow DOM. The component executes CLI actions strictly through the Total Recall host bridge (`this.host.run(action, args)`).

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

## 2. Design Tokens & Styling Architecture
The component implements an Electric Cyan network palette:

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
- The card face never executes unverified remote code.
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

Use owner resolution to establish a unique target before SSH, authenticated remote execution or grant changes. Record authorization separately from network and execution. Resolve control keys through Auth and never forward them into card output. Keep the declared helper capability portable with caller-provided settings and transport. Apply writes through the owning mesh/native state path.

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

## Home Wi-Fi Mesh architecture

Keep the home router outside the mesh. The enrolled MacBook and Mac mini already exchange encrypted traffic directly over the LAN. The Mini's existing MagicDNS origin is reachable from the MacBook and the enrolled cloud peer. The dashboard health listener binds to loopback and the mesh address. A private LAN DNS name pointing at the Mini's LAN interface would still lack a listener on that address. See the [path evidence](MESH_CARD_AUDIT.md#path-observations). [MagicDNS](https://tailscale.com/docs/features/magicdns)

| Option | Use and decision |
| --- | --- |
| Direct peer path | Enrolled peers exchange data directly when they can establish a UDP path. The public Headscale control plane coordinates peers. DERP or an available peer relay can carry encrypted traffic if direct transport fails. The configured relay map and the observed direct path support different claims. [Tailscale connection types](https://tailscale.com/docs/reference/connection-types) · [Control and data planes](https://tailscale.com/docs/concepts/control-data-planes) |
| Subnet router | Revisit only for a named, authorized LAN-only device and service with a proven off-LAN need. The enrolled Mini is a candidate after validating its client variant and recovery path. Use the smallest host route and explicit source and port policy if approved. Approval of a route under the observed wildcard policy does not restrict which peers can use it. [Headscale routes](https://headscale.net/0.29.2/ref/routes/) · [Tailscale subnet routers](https://tailscale.com/docs/features/subnet-routers) |
| Exit node | Sends default internet egress through another enrolled node. The observed service path supplies no requirement for changing egress. [Tailscale exit nodes](https://tailscale.com/docs/features/exit-nodes) |
| Split DNS | Sends matching DNS queries to a selected resolver. A private resolver and the returned service address must be reachable, with the correct service listener and TLS name where applicable. The tested health endpoint already works through MagicDNS. [Tailscale DNS](https://tailscale.com/docs/reference/dns-in-tailscale) |

A future service-origin change requires evidence of a public hop and an existing private listener. Stage one authorized client and verify its resolved and connected addresses, redirect behavior, TLS and authentication where applicable. Roll back by restoring the previous origin and checking the previous service and fallback paths.

The peer-path observation proposal belongs to Mesh. If approved, use the existing peer resolver in [Mesh core](../../../../src/core/mesh.mjs) and the [CLI](../../../../src/cli/mesh.mjs). Declare the read operation in the [manifest](../../../../plugin.json), present the observation in the [peer-path block](../../../../ui/chunks/peer-path.md) and document it in the [Mesh skill](../../../../skills/mesh/SKILL.md). Keep timestamps and classification, and omit endpoint addresses.
