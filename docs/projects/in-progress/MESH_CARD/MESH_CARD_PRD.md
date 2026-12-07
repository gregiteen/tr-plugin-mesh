# MESH_CARD — Product Requirements Document

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`

---

## Plugin interface policy (2026-12-07)

Plugin Homes ARE the VibeBrain Remote interfaces. A plugin Home is the root `DESIGN.md`, the owner Home and panel (`ui/home.js`, `ui/panel.js`), and the composable SSSS UI blocks (`ui/chunks/*.md`). Plugin cards are NEVER customized: this project keeps no `ui/card.js`, no `<tr-mesh-card>` element and no `--face-*` token block. The tokens live in the root `DESIGN.md`. Audit 2026-12-07 against the source: `ui/` holds only `home.js`, `panel.js`, `chunks/`, `LOGO.md` and `logo.svg`, and no card source exists. Every card task or spec below is retired as superseded by the Home and SSSS blocks. Historical rows stay as history. CLI, Auth, Home, SSSS block, test and daemon work stays in force.

## 1. Executive Summary
The Mesh plugin controls WireGuard peer coordination, Headscale network administration, remote node enrollment, latency measurement, and leader election across distributed infrastructure. This document outlines requirements for the native Mesh Home and SSSS blocks, establishing interface standards, token governance, and fail-closed state representation. The former card requirements are retired.

## 2. Problem Statement
Distributed mesh systems are complex and require clear visibility across peer nodes, connection quality, access grants, and administrative roles. The native Mesh Home must present live mesh topology and control operations through a tokenized, accessible surface.

### VibeBrain Remote W6

Mesh must publish the `mesh_node` definition for C8 (Auth ships `device:record`) and validate current node records. The roster must offer Remote for enrolled nodes using the stable ID from inventory. Run Mesh access discovery for the two enrolled records with missing logins and report the observed result. Auth owns C1 device credential operations.

## 3. Goals and Non-Goals
### Goals
- Present five operational screens: Fleet, Nodes, Latency & Probes, Access Grants, and Leader Status.
- Retired 2026-12-07: custom `--face-*` card styling. Tokens come from the root `DESIGN.md`.
- Consume host tokens (`--text-primary`, `--border`) for seamless dashboard integration.
- Ensure all interactive touch targets meet or exceed 44px height.
- Respect reduced motion accessibility preferences.
- Maintain 100% clean validator status in `record.mjs` (27/27 pass, 0 warnings).

### Non-Goals
- Modifying underlying WireGuard networking tunnels or routing tables.
- Reusing Greg's private control server across new developer scaffolds.
- Using NFS mounts for file transfers instead of mesh transport channels.

## 4. User Personas & Core Journeys
### Persona
- **Operator (Greg)**: Manages mesh nodes (Mac mini, Cloud srv, MacBook), inspects latency probes, verifies leader election, and deploys configuration keys.

### User Journeys
1. **Fleet Topology Inspection**: Operator checks active peer nodes, IP assignments, and heartbeat timestamps.
2. **Ping & Latency Verification**: Operator triggers network latency probes across mesh nodes to identify routing anomalies.
3. **Leader Status Audit**: Operator inspects the distributed Raft / lease leader across registered nodes.

## 5. Functional Requirements
- **FR-1** (retired 2026-12-07): card `--face-*` block. Superseded by the root `DESIGN.md` tokens.
- **FR-2**: Dashboard host properties (`--text-primary`, `--border`) must govern text and border styling.
- **FR-3**: Missing or pending metrics must render as em dashes (`—`) without reassuring defaults.
- **FR-4**: Re-read actions must disable controls and indicate active progress.
- **FR-5**: All buttons and interactive inputs must satisfy the 44px minimum height rule.

## 6. Non-Functional Requirements
- **Performance**: Status renders within 25ms of payload receipt.
- **Reliability**: Network timeouts handle gracefully without crashing the UI.
- **Accessibility**: Full keyboard tab order and focus-visible indicators.

## 7. Success Criteria & Metrics
- `record.mjs` returns 0 errors and 0 warnings (27/27 pass).
- `npm test` passes 100% of test suites (345/345 pass).
- UI renders seamlessly across desktop and mobile screens.

### FR-Legacy: Legacy Code & Template Eradication
- Eradicate legacy copied template markup including metric strips, terminal deck readouts, and wrappers around legacy card layouts.
- Prohibit simulated metrics or synthetic interval timers; all values must derive from authentic host execution channels.
- Enforce full design token integration declared in the design specification.

---

## Workstream: node resolution (`NODE_RESOLUTION`, 2026-11-02)
Derived from audit findings A-101 to A-107 (`MESH_CARD_AUDIT.md`, "Workstream audit — node resolution").

### Problem
`mesh nodes` prints names and ids that no other command accepts. On the Mac mini the droplet is listed as `portfolio-site` (id `1`), yet `mesh exec portfolio-site …` and `mesh access portfolio-site` answer `No mesh node matches "portfolio-site"`, so operators and agents fall back to raw addresses.

### Requirements
- **NR-FR-1**: Every name `mesh nodes` prints resolves in every command that takes a node: `exec`, `ssh`, `access <node>`, `access <node> --user …`, `access discover <node>`, `ping <node>`, `file put <node>` and `dispatch`. That covers the Headscale `name` and `givenName`, the Tailscale `HostName` and `DNSName` (bare and qualified), the entity title, and every Tailscale, LAN and registry address.
- **NR-FR-2**: The id column of `mesh nodes` (Headscale node id) resolves, after addresses and names.
- **NR-FR-3**: One shared resolver in `src/core/mesh.mjs` does this; no command keeps its own fallback copy.
- **NR-FR-4**: A reference that matches two different live machines at the same precedence level is refused with both candidates named, never resolved to the first.
- **NR-FR-5**: A reference that resolves to this machine is still refused by `exec` and `ssh` (`isSelfNode`); `ping` keeps reporting it as the local node.
- **NR-FR-6**: Routine resolution needs no credential: the control server is asked only when local discovery and the vault do not match. When it cannot be asked, the not-found error says why.
- **NR-FR-7**: `setMeshNodeAccess` reports an ambiguous reference as `reason: 'node-ambiguous'`, and the HTTP access route answers 409 for it instead of "vault write rejected".

### Non-goals
- Changing the `mesh nodes` listing format.
- Changing how access, ssh arguments or self identity are computed.

### Success criteria
- `total-recall mesh exec portfolio-site hostname` prints the droplet's hostname against the installed plugin on the Mac mini.
- New tests cover a client hostname, a registry-only name and a registry id for `exec`, `access`, `ssh` and `ping`, plus ambiguity and self refusal; the full `npm test` passes on the Mac mini.

## Mesh CLI and transport acceptance — 2026-11-05

**ME-R1.** Restrict leader pinning, grants, enrollment and remote writes to explicit effects and verified targets. Return useful, redacted JSON and actual failure for denied or unreachable operations. A read-only view must never mutate the local or remote brain.

**ME-R2.** Verify supported enrolled node discovery, transport, literal argv/output, actual exit, timeout and disconnect on authorized targets. Keep local and cloud brains separate. Card acceptance requires the same observed data and error semantics. Prove the declared helper brick separately.

## ME-UI · Mesh Home and SSSS operation blocks

- Publish Mesh Home with Machines, Flows, Placement, Boundary, and Join. Show live node state, control verification, and saved Auth credential presence separately. Continue to label recorded-only nodes and unverified execution explicitly.
- Include SSSS page blocks for every declared operation. Bind verified nonsecret output fields where the owner returns structured data. Provide terminal handoffs for interactive SSH and enrollment key issuance.
- Keep shared credential handling with Auth. Retire the card, publish the root design, and load the fleet execution probe on explicit operator input.

## Focused operator blocks — 2026-11-08

Cover routine operator workflows with owner-authored blocks, including local enrollment, verified control, fleet observations and SSH. Each block must identify actual operations or output fields and explain the operator's next step.

## Local quick-start evidence — 2026-11-21

The owner README gives operators an ordered first check and next workflow, the expected result, prerequisites, and separately marked live effects. Acceptance for this local update uses the scoped fixture or CLI output in [Local quick-start evidence](evidence/local-quick-start.md).

## Workstream: command budgets and dispatch resolution (`COMMAND_BUDGETS`, 2026-11-29)
From audit findings CB-101 to CB-104.

- **CB-FR-1**: `mesh exec` runs for its own budget: 60 s by default, or `--timeout <seconds>` (1–590). The runner never stops it first.
- **CB-FR-2**: `doctor` probes peers concurrently, so its run time is one probe budget, not the sum.
- **CB-FR-3**: `ping`, `file`, `doctor` and `dispatch` declare runner budgets above their own bounded work.
- **CB-FR-4**: `dispatch` resolves its target through `resolveMeshNode`, accepting every name `mesh nodes` prints, refusing shared names, and treating this machine as local.

**Success criteria:** a remote command that takes longer than 30 s completes through `total-recall mesh exec`; the suite passes on the Mac mini; the release reaches npm, the total-recall bundle and every machine.
- **CB-FR-5** (CB-105): `mesh exec <node> --detach <cmd…>` starts the command as a job on the node that survives the session, and prints its id. `mesh job <node> <id> [--wait <seconds>] [--json]` reports `running` or `done` with the exit code and the log tail; the command exits with the job's code when done and 75 while it runs.
- **CB-FR-6** (CB-106): `exec`, `dispatch` and every other caller of `execMeshCommand` refuse a command that backgrounds itself (`nohup`, `setsid`, `disown`, a background `&`, `screen -d`, `tmux … -d`) and name `--detach`.

## Workstream: host config startup bindings (`HOST_CONFIG_STARTUP`, 2026-12-03)

From audit findings HCS-101 to HCS-103.

- **HCS-FR-1**: Mesh config exposes only the nonsecret `brainDir`, `globalBrainDir`, and `port` runtime values used by Mesh.
- **HCS-FR-2**: Mesh config and every sibling host-runtime shim avoid reading host ESM namespace exports during module initialization.
- **HCS-FR-3**: Mesh does not export or re-export provider API keys or tokens; credential reads and writes continue exclusively through `tr-plugin-auth`.
- **HCS-FR-4**: A regression test simulates uninitialized host namespace bindings and proves startup imports complete without touching them.

**Success criteria:** all named credentials are absent from Mesh config exports, the regression test passes, and `npm test` exits 0 on Node.js v26.14.0.

## Workstream: owner CLI startup regression (`CLI_STARTUP`, 2026-12-04)

Based on audit finding CLI-101.

- **CLI-FR-1:** The linked `total-recall mesh --help` owner entry loads and prints help successfully after the lazy runtime config migration.
- **CLI-FR-2:** The `grants`, token status, and token set branches obtain `brainDir` from the default runtime config only when each branch uses it.
- **CLI-FR-3:** A focused automated regression loads the real owner CLI module and exercises its help path, so a missing named export fails the regression.
- **CLI-FR-4:** The change preserves existing command behavior and does not perform a peer connection or remote operation during the help smoke.

**Success criteria:** the real owner help smoke passes, the focused owner check passes, and `total-recall code-quality plugin-check` passes. Commit the verified branch locally and report its SHA; do not push.

## Workstream: local node reported offline (`MESH_SELF`, 2026-12-04)

Based on audit findings SELF-101 and SELF-102.

- **SELF-FR-1:** In a fresh process, `total-recall mesh status` reports `network_available: true` and live peers when `tailscale status --json` succeeds, and marks the node whose address is this machine's own as `self: true, online: true`.
- **SELF-FR-2:** `total-recall mesh ping <local node>` by short name, mesh DNS name or mesh IP returns `reachable: true, self: true`; a peer the client reports offline still returns `reachable: false, status: "offline"`.
- **SELF-FR-3:** Every other mesh CLI command (`nodes`, `doctor`, `ssh`, `exec`, `job`, `access`, `leader`) reads live status before using the synchronous getters.
- **SELF-FR-4:** Long-running callers keep the non-blocking refresh; no change reintroduces a blocking `spawnSync` status read.
- **SELF-FR-5:** Regression tests start from an empty status cache and fail if an entry point reads before the refresh completes.

**Success criteria:** the full `npm test` suite passes on the Mac mini; live `mesh ping macmini`, `mesh ping 100.64.0.2` and `mesh status` show the mini as self and online; `mesh ping chromebook` still reports offline.
