# MESH_CARD — Audit

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Status**: Complete
> **Audited commit**: ec2d3544256eb20235b2a0c4f83733075c3db73e

---

## VibeBrain Remote W6 audit (2026-12-02)

Audited `c619eae` against VIBEBRAIN_REMOTE Architecture §1, C1 and C8, and Audit A-010 and A-019. The Mac mini baseline passed `npm test` with 43 Node tests and 420 Vitest tests.

| Finding | Evidence | Mesh work |
| --- | --- | --- |
| A-010 | The host SSSS bridge supplies a generic `mesh_node` placeholder. Mesh owns no field definition and ships no `device` definition. `ui/chunks/node-roster.md` presents static text. Live client status supplies a stable ID that `src/core/mesh.mjs` drops. | Ship a Mesh SSSS registry and use it for node writes. Carry stable IDs to the roster and author a Remote link for each enrolled node with an ID. Auth owns device pairing and revocation. |
| A-019 | `mesh nodes --json` identified two enrolled records with no login. Explicit `mesh access discover` returned exit 1 and `not answering on ssh` for each. | Record the probes and keep login status pending until SSH answers. |

SSSS 0.14.8 refuses duplicate primitive names. The pinned host bridge adds its placeholder even when passed an explicit registry directory. The dashboard mounts native panels in an `allow-scripts` sandbox, which blocks top-level navigation. W6 can ship the native link and verify it in a browser preview. Dashboard navigation requires host integration.

### Second pass (2026-12-02, Claude Code, at `e350f5e`)

| Finding | Evidence | Mesh work |
| --- | --- | --- |
| W6-B01 (P1) | `total-recall` `frontend/src/components/plugins/PluginPanel.tsx:195` mounts panels with `sandbox="allow-scripts"`. `plugin-frame.ts:46-53` exposes `run` and Auth bridges only. `DrawerMarkup.tsx:4-5` strips `href` from block HTML. No message type navigates. | Mesh cannot open `/remote/` from the current dashboard. Call `host.navigate` when the host provides it. State the refusal otherwise. The host change belongs to the `total-recall` workstream. |
| W6-B02 (P2) | The first pass replaced the host `processViaPackageKernel` with a bare engine call. The host version (`total-recall` `src/core/ssss-kernel-bridge.mjs`) also applies the protocol-path rule, fills universal frontmatter and appends `audit.jsonl`. | Restore the protocol-path rule and envelope preparation from the host exports. The audit line needs the host. |
| W6-B03 (P3) | `total-recall mesh access discover` at 2026-12-02T01:06Z: both nodes exit 1, `not answering on ssh (asleep, offline, or no ssh server)`. `mesh nodes --json` reports both `offline`. One reports `os: iOS`; the Home treats that OS as having no remote shell. | No login recorded. Rerun when each node is online. |

| W6-B04 (P2) | Coordinator correction, 2026-12-02: extension types are namespaced, every document carries `type`, `title`, `description`, `timestamp`, and Auth ships `device:record`. The first pass defined a bare `device` here and omitted the universal fields from `required_fields`. | Remove `device`. Require the universal fields. Validate examples with `total-recall ssss validate --file <doc> --extension registry/extensions/mesh.json`. |

Type name. The other contracts use `<registry>:<noun>` (`device:record`). Every stored node document and the host catalog use `mesh_node`. Renaming the primitive to `node` makes each stored document an unknown type until a migration and a host change land together. This pass keeps the primitive `mesh_node` (qualified `mesh:mesh_node`) and leaves a rename to the coordinator.

References [SSSS registry spec](https://github.com/gregiteen/ssss), [client status ID](https://github.com/tailscale/tailscale/blob/main/ipn/ipnstate/ipnstate.go), [control-plane stable ID](https://github.com/juanfont/headscale/blob/main/hscontrol/types/node.go), [iframe navigation rules](https://html.spec.whatwg.org/dev/iframe-embed-object.html).

## Process note
None. Audit is authored first before any subsequent documents or code changes.

## 1. Scope and method
- **Request being audited for:** Audit and validate the bespoke `<tr-mesh-card>` component. Confirm the absence of card engine wrappers, verify fleet node topology visualization, check scaffold export, and ensure complete validator compliance.
- **Repositories / paths in scope:** `/Users/gregoryiteen/github/tr-plugin-mesh/ui/card.js`, `/Users/gregoryiteen/github/tr-plugin-mesh/ui/DESIGN.md`, `/Users/gregoryiteen/github/tr-plugin-mesh/test/`.
- **Out of scope:** Core Headscale API coordination and wireguard key management.
- **Audit method:** Full source reading, AST pattern search, unit test suite execution, and `record.mjs` validator analysis.

## 2. Inventory
| Area | Path | Size | Authored / generated | Tracked in git |
|---|---|---|---|---|
| Card Component | `ui/card.js` | 28.5 KB | Authored | Tracked |
| Design Tokens | `ui/DESIGN.md` | 3.1 KB | Authored | Tracked |
| Plugin Manifest | `plugin.json` | 13.8 KB | Authored | Tracked |
| Capability Scaffold | `capability/index.mjs` | 4.8 KB | Authored | Tracked |
| CLI Runtime | `cli.mjs` | 3.3 KB | Authored | Tracked |

- **Entry points:** `cli.mjs` (CLI command), `ui/card.js` (Web Component `<tr-mesh-card>`).
- **Tracked but should not be:** None.

## 3. Runtime surface
### Routes / commands
| Route or command | Method | Who can call it | File:line | Notes |
|---|---|---|---|---|
| `status` | CLI | Operator / UI | `cli.mjs:20` | Fleet topology and node presence |
| `nodes` | CLI | Operator / UI | `cli.mjs:20` | Connected mesh node inventory |
| `ping` | CLI | Operator / UI | `cli.mjs:20` | Node latency and reachability probe |
| `leader` | CLI | Operator / UI | `cli.mjs:20` | Active mesh leader identification |

### Scheduled jobs and background processes
Background daemon maintains keep-alive ping cycles and registers node presence updates.

### Environment variables
`HEADSCALE_API_KEY`: Resolves securely through the global auth secrets store.

## 4. Data and state
| State | Location | Format | Writer | Personal data? | Deployed / synced? |
|---|---|---|---|---|---|
| Node Registry | Headscale control server | SQLite / In-memory | Headscale daemon | No | Fleet-synced |
| Mesh Grants | `data/mesh/grants.json` | JSON | Grant manager | No | Local store |

## 5. Integrations
| Service | Account / credential | Where the credential comes from | Used at |
|---|---|---|---|
| Headscale Server | Headscale API Key | Enclave secrets store | Mesh administration |

## 6. Security and privacy
- **Authentication:** Control server API tokens and WireGuard cryptographic keys.
- **Isolation:** Capabilities scaffold exports cleanly with zero Total Recall runtime dependencies.

## 7. Standing-rule conflicts
| Rule (source) | Conflict found | Evidence | Finding |
|---|---|---|---|
| None | Zero standing rule conflicts observed | `record.mjs` | Clean |

## 8. Quality baseline
- **Host and command:** Mac mini (`darwin-arm64`), `npm test`.
- **Record Validator:** 27 passed, 0 failed, 0 warnings (100% clean marks).

## 9. Debt and dead code
The interface is entirely bespoke, uses full tokenization, supports four authentic operational screens, and avoids template frameworks.

## 10. Deploy and operations
- Shipped via npm (`tr-plugin-mesh`).
- Zero breaking changes to capability exports or CLI outputs.

## 11. Content and product fit
Card face represents fleet presence, node latency, access grants, and leader coordination with radical utility.

## 12. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| A-001 | Low | Project management documentation suite uninitialized | `docs/projects/` missing | Tracking gap | Author 5-file project documentation set | fix in this project |

## 13. Impact on the requested change
Authoring the required 5-file project set ensures full documentation compliance across all default bundled plugins.

## 14. Decisions
| Question | Recommended default | Answer |
|---|---|---|
| Maintain four-screen mesh console? | Yes, Fleet/Nodes/Access/Leader reflect authentic administrative workflows | Adopted |

## Completion checklist
- [x] All sections completed without omissions
- [x] Baseline test results recorded
- [x] Preposition rule verified across all sentences

---

# Workstream audit — node resolution (2026-11-02)

> **Workstream**: `NODE_RESOLUTION` (lives inside this active plan, per `docs/projects/README.md`)
> **Author**: Claude Code (side session of the ssss 0.13.0 release session)
> **Date**: 2026-11-02
> **Audit Status**: Complete
> **Audited commit**: a33278342c936506b25192db533e98673745e092 (working tree carries prior uncommitted edits to `package.json`, `package-lock.json`, `.cursorrules`, `.cursor/rules/total-recall.mdc`; untracked `.agent/` and `docs/projects/`; none touch the mesh resolver)

## Process note
None. No code or document was changed before this audit; the baseline suite ran first.

## NR-1. Scope and method
- **Request being audited for:** every name and id that `total-recall mesh nodes` prints must resolve in every command that takes a node (`exec`, `access`, `ssh`, `ping`, plus `access discover`, `access --user` and `file put`, which reach the same resolver), through one shared resolver. The self-node refusal (`isSelfNode`) stays intact.
- **Defect, reproduced 2026-11-02 on the Mac mini:** `mesh nodes` lists the droplet as `portfolio-site` (id `1`, 100.64.0.1); `mesh exec portfolio-site hostname` and `mesh access portfolio-site` fail with `No mesh node matches "portfolio-site"`; `mesh exec 100.64.0.1 hostname` prints `mail`; `mesh exec 1 …` fails.
- **Paths in scope:** `src/core/mesh.mjs`, `src/cli/mesh.mjs`, `src/server/routes/mesh.mjs` (access write route), their specs, `test/`.
- **Out of scope:** the `mesh nodes` listing format (see decision NR-14); Headscale/Tailscale transport; card UI.
- **Method:** read `src/core/mesh.mjs` and `src/cli/mesh.mjs` whole; searched every caller of `findMeshNode`, `execMeshCommand`, `setMeshNodeAccess` and `headscaleFetch(`; compared live `tailscale status --json` with `mesh nodes`; checked upstream field semantics (Headscale `gen/client/v1/client.gen.go` `Node`: `id` string, `name`, `givenName`, `ipAddresses`; Tailscale `ipnstate.PeerStatus.HostName` is "not a DNS name or necessarily unique"; Headscale issue #647: `name` is the client hostname, `givenName` the MagicDNS name).

## NR-2. Inventory
| Area | Path | Size | Authored / generated | Tracked in git |
|---|---|---|---|---|
| Resolver, exec, access write | `src/core/mesh.mjs` | 823 lines | Authored | Tracked |
| CLI handlers | `src/cli/mesh.mjs` | 880 lines | Authored | Tracked |
| Access write route | `src/server/routes/mesh.mjs` | — | Authored | Tracked |
| Self-node tests | `test/self-node.test.mjs` | 58 lines | Authored | Tracked |
| CLI spec | `src/cli/mesh.spec.mjs` | 141 lines | Authored | Tracked |

- **Entry points:** `cli.mjs` → `src/cli/mesh.mjs`; `cli.mjs file put` → `src/core/mesh-files.mjs` → `execMeshCommand`; `dispatch` → `src/core/presence.mjs` → `execMeshCommand`; HTTP `PUT` access → `setMeshNodeAccess`.

## NR-3. Runtime surface
| Command | Resolves its target with | File:line | Registry consulted? |
|---|---|---|---|
| `mesh nodes` | prints Headscale `name \|\| givenName` and `id` | `src/cli/mesh.mjs:322-331` | yes (prints it) |
| `mesh ssh <node>` | `findMeshNode`, then a private registry fallback | `src/cli/mesh.mjs:377-387` | only on miss; errors swallowed |
| `mesh exec <node>` | `execMeshCommand` → `findMeshNode(target, vaultRoot)` | `src/core/mesh.mjs:720` | no |
| `mesh access <node>` | `findMeshNode(target, vaultRoot)` | `src/cli/mesh.mjs:560` | no |
| `mesh access <node> --user` | `setMeshNodeAccess` → `findMeshNode` | `src/core/mesh.mjs:361` | no |
| `mesh access discover <node>` | `findMeshNode` | `src/cli/mesh.mjs:462` | no |
| `mesh ping <node>` | `findMeshNode` | `src/cli/mesh.mjs:644` | no |
| `mesh file put <node>`, `dispatch` | `execMeshCommand` | `src/core/mesh-files.mjs:13`, `src/core/presence.mjs:51` | no |

No scheduled job resolves user-typed targets. No environment variable is involved beyond the existing `HEADSCALE_API_KEY` (auth plugin).

## NR-4. Data and state
| State | Location | Format | Writer | Personal data? | Deployed / synced? |
|---|---|---|---|---|---|
| Live peers | `tailscale status --json` (local daemon) | JSON | Tailscale | Device names | No |
| Node registry | Headscale `/api/v1/node` | JSON | Headscale | Device names | No |
| Node entities (access) | global brain `system/mesh-nodes/*.md` | SSSS Markdown | `setMeshNodeAccess`, `patchOwnMeshNode` | Login account names | No |

Live comparison on the mini: Tailscale `HostName` / `DNSName` — `portfolio-site` / `cloud.mesh.…`, `penguin` / `chromebook.mesh.…`, `localhost` / `iphone.mesh.…`, `Greg’s MacBook Pro` / `gregs-macbook-pro.mesh.…`, `macmini` / `macmini.mesh.…`. `mesh nodes` prints the `HostName` form, the resolver only knows the `DNSName` form.

## NR-5. Integrations
| Service | Account / credential | Where the credential comes from | Used at |
|---|---|---|---|
| Headscale REST | `HEADSCALE_API_KEY` | auth plugin, in-process (`src/core/headscale-client.mjs:13-14`), HTTPS enforced by `assertSecureControlUrl` | `nodes`, `ssh` fallback; the fix adds it as a miss-only fallback for every resolver caller |
| Tailscale local daemon | none | local socket via CLI | `readMeshStatus` |

## NR-6. Security and privacy
- **Wrong-machine execution:** `exec`/`ssh` run commands on whatever the resolver returns. Tailscale `HostName` is not unique (the iPhone reports `localhost`), so once client hostnames resolve, a first-match rule could run a command on the wrong machine. The resolver must refuse an ambiguous reference.
- **Self tunnelling:** a name or id that resolves to this machine must still be refused by `isSelfNode` (`src/core/mesh.mjs:697`).
- **Registry fetch on a request path:** `setMeshNodeAccess` is reached from `PUT` in `src/server/routes/mesh.mjs:172`; the registry lookup uses the in-process auth module, not a CLI subprocess (rule `invariants-5ee1424d`).
- No secrets or PII added to git; fixtures use `example.test` names.

## NR-7. Standing-rule conflicts
| Rule (source) | Conflict found | Evidence | Finding |
|---|---|---|---|
| Mesh never ssh a node into itself (CLAUDE.md) | None today; must hold for ids and client hostnames too | `src/core/mesh.mjs:724`, `src/cli/mesh.mjs:394` | Covered by NR tests |
| Fix at the source, no per-handler copies (task, `invariants-63f17ef5`) | `ssh` carries a private resolver fallback | `src/cli/mesh.mjs:375-387` | A-103 |
| Explicit failures (TR skill) | `ssh` fallback swallows registry errors | `src/cli/mesh.mjs:385` | A-103 |

## NR-8. Quality baseline
- **Host and command:** Gregorys-Mac-mini.local, `npm test` in `~/github/tr-plugin-mesh` (runs `node --test test/*.test.mjs && vitest run`).
- **Snapshot:** commit `a332783` plus the prior uncommitted edits listed in the header (pin bump and compiled instruction surfaces only).
- **Evidence:** run 2026-11-02 by Claude Code, log `scratchpad/baseline.log`, exit status 0.
- **Result:** node:test 39/39 pass; vitest 30 files, 318/318 pass.
- **Failures:** none.
- **Coverage gaps around touched files:** no test resolves a node by client hostname, registry name or registry id in any command; the CLI `ping` test mocks `findMeshNode` away; no test covers ambiguous names.

## NR-9. Debt and dead code
- The `ssh` handler's registry fallback duplicates resolution logic (A-103).
- `findMeshNode`'s synthetic registry node lacks `online`, `ips` and `self`, so `ping` would call a registry-only node offline without asking.

## NR-10. Deploy and operations
- Ships as the `tr-plugin-mesh` npm package into the shared plugin folder; release and propagation need Greg's explicit word.
- A deploy cannot destroy data here: the change is read-side resolution plus one write path (`setMeshNodeAccess`) that keeps its Operation Contract envelope.
- Rollback: reinstall the previous plugin version.

## NR-11. Content and product fit
The operator reads names off `mesh nodes` and types them back. A listed name that every command rejects is the defect; an address workaround is what the release session had to use.

## NR-12. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| A-101 | P1-high | `exec`, `access`, `access --user`, `access discover`, `ping`, `file put` and `dispatch` resolve without the registry, so registry names never resolve | `src/core/mesh.mjs:361,720`; `src/cli/mesh.mjs:462,560,644` | Listed names fail; release propagation fell back to IPs | One shared async resolver with a miss-only registry fallback, used by every caller | fix in this project |
| A-102 | P1-high | `normalizeNode` keeps `DNSName` and drops Tailscale `HostName`, so the local daemon's own answer for `portfolio-site` is discarded | `src/core/mesh.mjs:86-94`; live `tailscale status --json` | 4 of 5 listed names fail even with no registry | Carry `os_hostname` and every Tailscale address on the node and match them | fix in this project |
| A-103 | P2-medium | `ssh` has a private registry fallback that swallows fetch errors | `src/cli/mesh.mjs:375-387` | Duplicate logic; a locked store reads as "no such node" | Delete it; use the shared resolver, which reports why the registry could not be read | fix in this project |
| A-104 | P2-medium | The node id column of `mesh nodes` resolves nowhere | `src/core/mesh.mjs:312-350` | Listed ids fail | Resolve the Headscale `id` as the last tier | fix in this project |
| A-105 | P2-medium | Matching is first-hit within a tier; client hostnames are not unique | `src/core/mesh.mjs:319-327`; upstream `PeerStatus.HostName` doc | Could run `exec` on the wrong machine | Refuse a reference that matches two live machines in the same tier; prefer live nodes over stale vault-only records sharing an address | fix in this project |
| A-106 | P3-low | Registry-only synthetic node has no `online`/`ips`/`self` | `src/core/mesh.mjs:341-345` | `ping` reports it offline | Build it with the registry's addresses and online flag | fix in this project |
| A-107 | P3-low | No test covers registry names, ids, client hostnames or ambiguity | `src/cli/mesh.spec.mjs:88-104` | Regression undetected | Add resolver unit tests and CLI tests for `exec`, `access`, `ssh`, `ping` | fix in this project |

## NR-13. Impact on the requested change
| Requested change | Blocked / shaped / affected by | Findings |
|---|---|---|
| Every listed name resolves | Needs both the local `HostName` and the registry names | A-101, A-102 |
| One shared resolver | Removes the `ssh` copy | A-103 |
| Ids resolve | Registry-only identity | A-104 |
| Safe resolution for `exec` | Non-unique client hostnames | A-105 |
| Self refusal intact | Must apply to ids and client hostnames | NR-6, NR-7 |

## NR-14. Decisions
| Question (owner only) | Recommended default | Answer |
|---|---|---|
| Should listed ids resolve? | Yes, as the last tier, after addresses and names, because `mesh nodes` prints them | Adopted by this workstream (task left it to the implementer) |
| Change `mesh nodes` to print `givenName` (unique) instead of `name`? | No; keep the listing and make both names resolve | Kept as is; Greg may change the listing later |
| Consult the registry on every resolution? | No; only when local discovery misses, so routine commands need no credential | Adopted |

## NR completion checklist
- [x] Sections NR-1 to NR-14 filled
- [x] Baseline tests run before any change, results recorded in NR-8
- [x] Every finding has a severity and a disposition
- [x] Audit Status Complete and audited commit recorded

## Mesh CLI and transport acceptance — 2026-11-05

Current Mac mini baseline from a disposable copy of the working source (base `beefd28` with local changes) and already installed dependencies. `npm test` exited 0. 39 Node tests and 361 Vitest tests passed. The first run failed one meshVaultRoot fixture because the audit set an outer AGENT_DIR before module initialization. Letting the suite's per-worker root take precedence produced the result above with unchanged source. Installed-host, hardware and provider receipts remain separate.

**ME-B01 (P1)**. `plugin.json` marks `leader` read, yet `src/cli/mesh.mjs:601–614` implements `leader pin` with `setLeaderPin`. Separate or scope the mutating path before using this label for host authorization. `preauthkey` intentionally prints one secret for a CLI operator at `src/cli/mesh.mjs:589–597`. Keep it out of machine/status/card responses and document how authorized enrollment receives the key.

**ME-B02 (P1)**. `cli.mjs:29–36` shows that `status` and JSON `nodes` report observations while `probe` sets failure on unverified control. Membership, access record, network reachability and actual remote execution are separate. The manifest declares a specific control/SSH helper capability with eleven exports. No consumer BRICK.md was present. The declaration does not transfer the Total Recall routes, UI or grant handling to a standalone consumer.

Reviewed [Tailscale SSH access policy](https://tailscale.com/docs/features/tailscale-ssh) and [Tailscale access control](https://tailscale.com/docs/features/access-control) on November 5.

## ME-UI · Mesh Home and SSSS operation blocks

The five fleet views live in the retired card, while the panel only configures the Auth credential. The CLI declares 20 operations and the owner has no SSSS blocks. The Mini's live `status`, `nodes`, and `token status` returned separate control and enrollment observations, six node records, and credential presence. The Home can use those contracts without equating a saved key, local network state, membership, login, and remote execution.

The mixed-effect `token` operation requires write authority even for presence. The Home needs a dedicated read operation that returns a boolean. Enrollment key issuance and interactive SSH use the terminal. Fleet execution probes run an explicit fixed command on peers and should start only when the operator requests that observation. The existing probe still lists the deprecated Gemini harness alongside Antigravity.

Reviewed [Tailscale CLI status and ping](https://tailscale.com/docs/reference/tailscale-cli), [Headscale registration](https://headscale.net/0.28.0/ref/registration/), and [Headscale policy](https://headscale.net/stable/ref/policy/).

## Focused operator blocks — 2026-11-08

The installed catalog has 20 validated page blocks and covers every declared operation. The authenticated Global Brain dashboard runner completed the `view --json` local read with exit 0. More focused entries are needed for local enrollment, verified control, fleet observations and SSH. Live provider, privileged and remote operations remain separate acceptance checks.

## Local quick-start evidence — 2026-11-21

Current working tree based on `f8e47d5`. The owner source was inspected in place, including pre-existing local changes. Exit 0, 2 passed. The tests confirmed host-free imports and check-only lifecycle evaluation through the injected runner.

Installed `total-recall mesh --help` exits 1 at Auth bootstrap. Owner `node cli.mjs --help` exits 1 without an explicit Total Recall host runtime. The Home fixture suite exits 1 for missing `jsdom`. No unlock, install, peer connection, or network request was performed by the captured fixture.

[Local quick-start evidence](evidence/local-quick-start.md) contains the command, screenshot, and scope.

---

# Workstream audit — command budgets and dispatch resolution (2026-11-29)

> **Workstream**: `COMMAND_BUDGETS` (inside this active plan, per `docs/projects/README.md`)
> **Author**: Claude Code
> **Date**: 2026-11-29
> **Audit Status**: Complete
> **Audited commit**: b81a44d5c0ee0e961cd9e9b28c5cad48f82c456e (working tree carries the uncommitted quick-start evidence, wiki refresh, SSSS 0.14.6 skill, total-recall-brain 3.52.0 pin and compiled surfaces; none touch the files below)

## CB-1. Scope and method
- **Request:** Greg, 2026-11-29: fix the follow-ups from the 0.2.6 release. Here, the one that lives in this plugin: `total-recall mesh exec` is stopped at 30 s although `execMeshCommand` allows 60 s.
- **Method:** read `src/core/plugin-runner.mjs` in total-recall 3.52.1 (`DEFAULT_TIMEOUT_MS = 30_000`; a subcommand's declared `timeout_ms`/`timeoutMs` overrides it, max 600 000), this repo's `plugin.json` `cli.subcommands`, `src/cli/mesh.mjs` (`doctor`, `exec`, `ping`) and `src/core/presence.mjs` (`dispatchMesh`).
- **Out of scope:** the runner itself (core), interactive `ssh` (the runner attaches it with no timer).

## CB-2. Inventory
| Area | Path | Notes |
|---|---|---|
| Manifest | `plugin.json` | `view` 60 s and `access` 180 s declared; every other subcommand runs on the 30 s default |
| CLI | `src/cli/mesh.mjs` | `exec` has no budget flag; `doctor` probes peers one at a time |
| Dispatch | `src/core/presence.mjs:42-54` | target checked by exact hostname or address before `execMeshCommand` |

## CB-3. Runtime surface
| Command | Own work bound | Runner budget today |
|---|---|---|
| `exec` | `execMeshCommand` 60 s, plus a registry lookup on a miss (10 s) | 30 s |
| `doctor` | 15 s per reachable peer, in sequence | 30 s |
| `ping` (all nodes) | 4 s fetch + 2 s ICMP per peer, in sequence (`spawnSync`) | 30 s |
| `file put` | 20 s transfer + resolution and registry lookup | 30 s |
| `dispatch` | 10 s presence fetch + 60 s `execMeshCommand` | 30 s |

## CB-4. Data and state
No data or state changes; budgets and resolution only.

## CB-5. Integrations
None new. `dispatch` keeps using the auth-backed presence read and mesh execution.

## CB-6. Security and privacy
- `dispatch` must refuse an ambiguous name, exactly as `exec` does, so a shared machine hostname never runs a command on the wrong host.
- A larger runner budget never removes a command's own timer: `execMeshCommand` still kills ssh at its budget.

## CB-7. Standing-rule conflicts
| Rule | Conflict | Evidence | Finding |
|---|---|---|---|
| Fix at the source (`report-breakage-then-fix-at-the-source`) | Release scripts work around the 30 s stop by detaching remote jobs | ssss tracker 2026-11-28 ("detached, because the mesh runner ends a command after 30 seconds") | CB-101 |

## CB-8. Quality baseline
- **Host and command:** Gregorys-Mac-mini.local, `npm test` in `~/github/tr-plugin-mesh`, 2026-11-29T17:38Z.
- **Snapshot:** `b81a44d` plus the uncommitted working tree listed in the header.
- **Result:** node:test 43/43; vitest 32 files, 364/364; exit 0. Log: scratchpad `mesh-baseline-1129.log`.

## CB-9. Debt and dead code
`ping` all-nodes uses `spawnSync` for ICMP, so its probes cannot overlap; left as is and given a budget.

## CB-10. Deploy and operations
Ships as `tr-plugin-mesh` on npm and as the bundled copy inside total-recall-brain (`scaffold/.agent/skills/total-recall/plugins/mesh`, pinned by `scripts/scaffold-plugins.json`). Both need the release.

## CB-11. Content and product fit
An operator who runs a 45-second command on a peer gets `[runner] killed after 30000 ms` with no output; agents detach jobs to avoid it.

## CB-12. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| CB-101 | P1-high | `exec` is stopped by the runner at 30 s while its own budget is 60 s, and no flag can extend it | `plugin.json` `exec` has no `timeout_ms`; `plugin-runner.mjs:18,88-89` | Long remote work fails silently; callers detach jobs | Declare the runner maximum for `exec` and add `--timeout <seconds>` bounded below it, so `execMeshCommand`'s own timer always governs | fix in this project |
| CB-102 | P2-medium | `doctor` probes peers in sequence at 15 s each | `src/cli/mesh.mjs:216-275` | Two slow peers exceed 30 s | Probe concurrently; declare a budget | fix in this project |
| CB-103 | P2-medium | `ping`, `file` and `dispatch` have no declared budget above their own work | `plugin.json` | Same stop on slow or many peers | Declare budgets from CB-3 | fix in this project |
| CB-104 | P1-high | `dispatch` validates its target by exact hostname/address, so names `mesh nodes` prints are refused and shared names are not detected | `src/core/presence.mjs:48-50` | Gap left by the NODE_RESOLUTION workstream | Resolve through `resolveMeshNode`; detect self with `isSelfNode` | fix in this project |
| CB-105 | P1-high | No sanctioned way to run a remote job longer than one `exec` budget, so callers hand-roll `nohup ... &` through `exec` and poll a log | ssss `skills/push/scripts/propagate-release.mjs:324-337`; this session's 0.2.6 installs (`setsid sh -c ... &`) | Each caller reinvents detach, log, exit status and cleanup; Greg 2026-11-29: close the workarounds so agents cannot use them | `mesh exec --detach` starts a supervised job and returns its id; `mesh job <node> <id> [--wait <s>]` reports state, exit code and log tail | fix in this project |
| CB-106 | P1-high | `exec` runs any backgrounding it is given (`nohup`, `setsid`, `disown`, a trailing `&`) | `src/core/mesh.mjs` `execMeshCommand` | The workaround stays usable after CB-105 | `execMeshCommand` refuses hand-made backgrounding and names `--detach` | fix in this project |

## CB-13. Impact on the requested change
| Requested change | Affected by | Findings |
|---|---|---|
| `mesh exec` runs past 30 s | runner default | CB-101 |
| Every mesh command finishes within its own bound | sequential probes, missing declarations | CB-102, CB-103 |
| Every listed name resolves everywhere | `dispatch` pre-check | CB-104 |

## CB-14. Decisions
| Question | Recommended default | Answer |
|---|---|---|
| `exec` default budget | Keep 60 s; `--timeout` up to 590 s | Adopted |
| Runner budget for `exec` | 600 000 ms (runner maximum), so the command's own timer always fires first | Adopted |

## CB completion checklist
- [x] Sections CB-1 to CB-14 filled
- [x] Baseline recorded before any change
- [x] Every finding has a severity and a disposition
- [x] Audit Status Complete and audited commit recorded

---

# Workstream audit — host config startup bindings (`HOST_CONFIG_STARTUP`, 2026-12-03)

> **Workstream**: `HOST_CONFIG_STARTUP` (inside this active project)
> **Audit Status**: Complete
> **Audited runtime**: Node.js v26.14.0 in the task checkout

## HCS-1. Scope and method
- **Request:** Remove all API-key/token exports from `src/core/config.mjs`, prevent Node 26 ESM temporal-dead-zone failures while Total Recall imports Mesh routes during startup, and add a regression test.
- **Method:** Read Mesh config and host-runtime shims, trace their imports, inspect Auth-owned credential access, and run the current `npm test` baseline.
- **Baseline:** `npm test` exited 0: Node tests 47/47; Vitest 426/426 across 35 files.

## HCS-2. Findings
| ID | Severity | Finding | Evidence | Disposition |
|---|---|---|---|---|
| HCS-101 | P1 | `src/core/config.mjs` eagerly destructures eleven provider API key/token namespace bindings, including `googleApiKey`; startup may read an uninitialized ESM binding and crash on Node 26. | `src/core/config.mjs`; Node.js v26.14.0 runtime report | Remove every credential export and expose only the used nonsecret path/port settings through lazy access. |
| HCS-102 | P1 | Sibling host-runtime adapters use eager namespace destructuring (and `frontmatter.mjs` eagerly reads the default binding), so the same initialization-order failure can occur in circular startup imports. | `src/server/auth.mjs`, `src/core/plugin-distribution.mjs`, `src/cli/agent-dir.mjs`, `src/server/routes/_shared.mjs`, `src/core/{throttled-fetch,logger,vfs-documents,ssss-operation-service,meta-harness,frontmatter}.mjs`, `src/core/ssss-kernel-bridge.mjs` | Replace eager reads with deferred access while retaining the existing host-owned operations. |
| HCS-103 | P1 | Auth plugin loader exports are also destructured eagerly by Mesh credential readers before their first credential operation. | `src/core/credentials.mjs`, `src/core/mesh-auth.mjs`, `src/core/headscale-client.mjs` load Auth modules through host plugin runtime at module initialization. | Defer host loader and Auth operation reads until credential operations run; preserve Auth as the only credential owner. |

## HCS-3. Boundary and decision
`src/core/config.mjs` will expose only the three runtime values used by Mesh: `brainDir`, `globalBrainDir`, and `port`. Reads from the host module will be deferred until those values are used. Each sibling host-runtime shim will likewise defer host namespace reads. Auth remains the sole credential owner.

## HCS-4. Acceptance
- A regression test proves importing config and sibling shims does not read a deliberately TDZ-like host namespace during module initialization.
- Mesh config exposes none of `googleApiKey`, `openAiApiKey`, `openRouterApiKey`, `braveApiKey`, `braveSearchApiKey`, `exaApiKey`, `githubToken`, `serperApiKey`, `tavilyApiKey`, `totalRecallToken`, or `trPat`.
- The complete `npm test` passes after implementation.

---

# Workstream audit — owner CLI startup regression (`CLI_STARTUP`, 2026-12-04)

> **Workstream**: `CLI_STARTUP` (inside this active project)
> **Audit Status**: Complete
> **Audited commit**: `1330e41543ec4a03a5ccea8dfca5925d68c58a7f`

## 1. Scope and method
- **Request:** Repair the linked Mesh owner's CLI startup regression caused by the lazy default runtime config migration; preserve deferred property reads and cover the real owner CLI entry.
- **Method:** Inspect `cli.mjs`, `src/core/config.mjs`, and all direct config consumers; invoke the linked owner entry before changes; run the plugin validator before changes.
- **Checkout:** Clean `main` at the requested commit before creating `fix/mesh-cli-lazy-config-consumers`; the base has one unpushed commit and no other changes.
- **Out of scope:** Mesh transport behavior, remote execution, broad feature work, installs, and pushes. Local branch commit is required by the operator's follow-up direction.

## 2. Inventory and runtime surface
- `src/core/config.mjs` now exports only a default lazy Proxy for `brainDir`, `globalBrainDir`, and `port`.
- `cli.mjs` is the owner entry loaded by `total-recall mesh`; it still imports named `brainDir` and uses it at exactly three call sites: `grants`, token status, and token set.
- `src/cli/server.mjs`, `src/core/leader-election.mjs`, and `src/core/status.mjs` already consume the lazy default config.
- `total-recall mesh --help` should load the owner module and return help without contacting a peer or reading a runtime setting.

## 3. State, integrations, security, and operations
- The repair reads the host's nonsecret runtime config only when one of the three existing branches needs `brainDir`; it adds no persistent state and does not read or print credentials.
- The owner help smoke is read-only. No peer connection, remote command, enrollment, install, push, or release is part of this workstream.
- The shared Mesh plugin is linked to this checkout (`total-recall plugin info mesh`); this checkout is the source of the installed owner entry.

## 4. Quality baseline
- **Owner check:** `total-recall mesh --help` exited 1 before argument handling with `SyntaxError: ... config.mjs does not provide an export named 'brainDir'` at `cli.mjs:8`.
- **Plugin check:** `total-recall code-quality plugin-check` passed before source changes.
- **Prior suite baseline:** the immediately preceding startup-binding work recorded 47 Node tests and 427 Vitest tests passing (474 total) at the base commit. This focused repair will run the owner-entry regression and requested plugin check only.

## 5. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| CLI-101 | P1-high | The owner entry statically imports removed named export `brainDir` from the lazy-config module. | `cli.mjs:8`; `src/core/config.mjs` has a default export only; linked `total-recall mesh --help` fails during ESM instantiation. | All Mesh owner CLI commands, including `--help` and `exec`, fail before dispatch. | Import the default runtime config and read `runtimeConfig.brainDir` only at the three existing call sites; add a real owner-entry help smoke. | fix in this project |

## 6. Impact and decisions
- This P1 finding blocks the serial Git worktree rollout. The operator specified the exact source change: default config import, deferred reads at the three current call sites, and a real entrypoint smoke after project records.
- No owner-only decision remains. Keep the change scoped to this finding and preserve lazy reads.

### Operator delivery update — 2026-12-04

The operator directed this worker to commit the verified branch locally, without pushing, after the focused regression and plugin check pass. This supersedes the initial task note assigning commit creation to the harness.

## Completion checklist
- [x] Scope, sources, failure baseline, impact, design constraint, and test baseline recorded before code changes.
- [x] Audit finding has severity, evidence, impact, recommendation, and disposition.

## Workstream: local node reported offline (`MESH_SELF`, 2026-12-04)

### Scope and baseline
Requested by the operator (Greg) in Chat on 2026-12-04 after Metaharness job `mx8f3nh9-88d3d4b9` abandoned its task because `total-recall mesh ping macmini --json` reported the Mac mini it was running on as `reachable: false, status: "offline"`. The operator authorized Chat to make this fix directly because two orchestration attempts (`mx8gn8aq-c0a842e4`, `mx8grv0w-b0087fb4`) could not admit a worker while the host was overloaded.

Baseline, observed on the Mac mini (Tailscale IP 100.64.0.2) at 2026-12-04T04:04Z:
- `total-recall mesh ping macmini --json` → `{"reachable": false, "status": "offline"}` and `total-recall mesh ping 100.64.0.2` behaves the same.
- `total-recall mesh status` → `network_available: false`, `state: "unavailable"`; every node is `vault_only: true`, `online: false`, `self: false`, although `enrollment.ips` lists 100.64.0.2 and `tailscale status` shows the cloud node and the MacBook active.
- `tailscale status --json` itself succeeds on this host.

### Cause
The working tree held an uncommitted change (last edited 2026-12-03 19:44–19:48 MST, no commit, no session editing it since) that replaced the blocking `spawnSync('tailscale status --json')` in `src/core/mesh.mjs` with an asynchronous `refreshMeshStatus()` and made `readMeshStatus()` return only the cached value while it starts a background refresh. The plugin is linked to this checkout, so the change is live. In any fresh process (every CLI invocation and plugin operation) the first synchronous read therefore returns `null`: `isMeshAvailable()` is false, `getMeshPeers()`/`getMeshSelf()` are empty, and `listEnrichedMeshNodes()` falls back to vault-only entities with `online: false, self: false`. `mesh ping` already returns `self: true` for the local node through `isSelfNode`, so the ping path is correct once it receives live status.

An earlier Chat diagnosis that `tailscale ping`'s "is local Tailscale IP" answer caused the offline result was wrong: `mesh ping` does not call `tailscale ping`.

### Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| SELF-101 | P1-high | Fresh-process status reads return `null` after the uncommitted async status refactor. | `src/core/mesh.mjs` `readMeshStatus()` returns the cache before the first `refreshMeshStatus()` resolves; `src/core/status.mjs` calls `clearMeshStatusCache()` then `isMeshAvailable()` synchronously. | Every mesh CLI command and status operation sees an empty mesh: the local node and live peers read as offline, and agents abandon work believing the machine is unreachable. | Keep the non-blocking refresh for long-running callers, and make one-shot entry points await a fresh read before any synchronous getter. | fix in this project |
| SELF-102 | P2 | No regression covers a fresh-process read. | Specs prime the cache by awaiting `refreshMeshStatus()` in `beforeEach`. | The regression shipped without a failing test. | Add tests that start from an empty cache and go through the real entry points. | fix in this project |

---

# Workstream audit — MESH_CARD docs and code reconciliation (`PM_AUDIT`, 2026-12-07)

> **Workstream**: `PM_AUDIT` (Phase 1 of the MESH_CARD Project Manager assignment)
> **Author**: Antigravity
> **Date**: 2026-12-07
> **Audit Status**: Complete
> **Audited commit**: f6fea8b6a98bbc64337638d1177400a6bdded2e5

## PM-1. Scope and method
- **Request:** Read all five `MESH_CARD` project documents alongside the owning source code, manifest, UI components, SSSS registry, tests, and configuration; record where docs and code disagree, stale or missing requirements, unverified claims, and gaps (including context for the first recorded open task: `"Inspect card rendering on dark dashboard at 360px mobile viewport"`). Change no source code in this phase.
- **Paths inspected:** `docs/projects/in-progress/MESH_CARD/` (all five files), `docs/projects/README.md`, `plugin.json`, `package.json`, `DESIGN.md`, `README.md`, `cli.mjs`, `ui/home.js`, `ui/panel.js`, `ui/chunks/` (23 blocks), `registry/extensions/mesh.json`, `skills/mesh/SKILL.md`, `src/core/config.mjs`, `src/core/status.mjs`, `src/core/screen-view.mjs`, `src/core/ssss-kernel-bridge.mjs`, `src/cli/mesh.mjs`, `test/manifest.test.mjs`, and `test/home.test.mjs`.
- **Policy check:** Document contents were treated strictly as project evidence; no source code was modified in Phase 1.

## PM-2. Quality baseline (2026-12-07)
- **Host and checkout:** `Gregorys-Mac-mini.local`, isolated checkout at commit `f6fea8b6a98bbc64337638d1177400a6bdded2e5` (`tr-plugin-mesh@0.3.9`).
- **Full suite (`npm run test`):** Exit 0. `node --test test/*.test.mjs`: 47 passed, 0 failed. `vitest run`: 37 test files passed, 435 tests passed (482 total tests).
- **Plugin validation (`total-recall code-quality plugin-check`):** Exit 0 (`Plugin check passed.`).
- **Gate status (`total-recall code-quality gate-status`):** Reported no configured code-quality gates in the isolated checkout path.

## PM-3. Context for the first recorded open task
- **Recorded task (`MESH_CARD_PROJECT_TRACKER.md:70`):** `Inspect card rendering on dark dashboard at 360px mobile viewport` under `Phase 5: Live Visual Inspection & Release Gate` (lines 67–74).
- **Why this task is stale as written:** The original `<tr-mesh-card>` component (`ui/card.js`), `ui/DESIGN.md`, and `--face-*` Electric Cyan token spec were retired during the ME-UI workstream (2026-11-08). Neither `ui/card.js` nor `ui/DESIGN.md` exists in the repository.
- **Current UI surface:** `plugin.json:282-336` declares `<mesh-home>` (`ui/home.js`, 464 lines) and `<mesh-panel>` (`ui/panel.js`, 39 lines), styled with root `DESIGN.md` (pine/slate Mesh Network Atlas palette using `--color-*`, `--spacing-md`, and `--radius-md`) plus 23 SSSS blocks in `ui/chunks/`.
- **Responsive implementation and verification gap:** `ui/home.js:235-238` uses `@container(max-width:690px)` to collapse `.panes` and `.login-form` to one column and `.strip` to two columns, with `min-height:44px` on interactive controls (`ui/home.js:188-191,216,228`). Prior visual checks on 2026-11-08 (380px) and 2026-12-02 (390px) ran in standalone sandboxed Chrome previews rather than the live dark dashboard at 360px, 768px, and 1280px. Re-scoping Phase 5 to `<mesh-home>` and `<mesh-panel>` on the live dark dashboard preserves the operator verification intent while removing references to retired artifacts.

## PM-4. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| PM-101 | P1-high | Core sections of all five `MESH_CARD` documents and Phase 5 open tasks still specify retired `<tr-mesh-card>`, `ui/card.js`, `ui/DESIGN.md`, and `--face-*` Electric Cyan tokens instead of `<mesh-home>` (`ui/home.js`), `<mesh-panel>` (`ui/panel.js`), and root `DESIGN.md`. | `MESH_CARD_PROJECT_TRACKER.md:15,19,25,67-74`; `MESH_CARD_AUDIT.md:41-56,98`; `MESH_CARD_PRD.md:12-65`; `MESH_CARD_ARCHITECTURE.md:20-68`; `plugin.json:282-336`; `ui/card.js` and `ui/DESIGN.md` absent. | Agents and Project Manager workflows pick up an unrunnable first open task targeting deleted files. | Supersede the retired card checklist in PRD, Architecture, Plan, and Tracker with `<mesh-home>` / `<mesh-panel>` dark-dashboard checks at 360px, 768px, and 1280px. | fix in next phase |
| PM-102 | P2-medium | Doc inventories, operation/block/test counts, and `README.md` command-timeout guidance disagree with current code. | `MESH_CARD_AUDIT.md:47-66` lists 4 CLI commands vs. 22 in `plugin.json:88-280`; `MESH_CARD_PRD.md:58,105` cites 345 tests and 20–21 blocks vs. 482 tests and 23 blocks in `ui/chunks/`; `README.md:74` still says commands stop after 30 s and advises backgrounding, contradicting `plugin.json:176-187` (`timeout_ms: 600000`) and CB-106 refusal; `skills/mesh/SKILL.md:18-33` omits `job` and several subcommands from its command list. | Operators and agents receive conflicting timeout guidance and outdated inventory counts. | Update `README.md:74`, `skills/mesh/SKILL.md`, and doc baselines to match `0.3.9` behavior. | fix in next phase |
| PM-103 | P2-medium | Tracker task checkboxes and structure have drifted from actual git state and five-file conventions. | `MESH_CARD_PROJECT_TRACKER.md:256` leaves `SELF-5: commit and land` open despite `f6fea8b6` on `HEAD`; line 92 leaves `ME-B01` unchecked although `leader` / `leader-pin` separation and `preauthkey` terminal-only enforcement shipped in `plugin.json:201-237` and `test/manifest.test.mjs:51-59`; five separate Action Log tables exist instead of one bottom append-only log; `MESH_CARD_DEVELOPMENT_PLAN.md:15-18` numbers W6 steps as `1, 4, 2, 3`. | Automated fleet-status parsing and human triage misread completed tasks as open. | Reconcile checkbox states (splitting remaining `ME-B01` live boundary verification from already-shipped manifest/CLI changes) and consolidate future entries into one bottom Action Log. | fix in next phase |
| PM-104 | P2-medium | Four genuine verification and external-dependency items remain open without consolidated tracking. | (1) `ME-B02`: fresh `0.3.9` peer/transport receipt and host-free `capability/index.mjs` consumer `BRICK.md` proof (`README.md:58`); (2) W6: SSH logins for two offline enrolled nodes (`MESH_CARD_PROJECT_TRACKER.md:164`), Total Recall dashboard `host.navigate` bridge (`line 166`), and host `audit.jsonl` line plus `mesh_node` vs. `node` type-name decision (`line 168`, `MESH_CARD_AUDIT.md:33`); (3) live dark-dashboard `<mesh-home>` checks at 360px/768px/1280px; (4) `mesh status` credential guard timeout noted at `MESH_CARD_PROJECT_TRACKER.md:264`. | Real release and cross-repo dependencies risk being hidden behind stale card tasks. | Track agent-closable verification separately from external host/operator gates in the reconciled plan and tracker. | external gate / next phase |
| PM-105 | P3-low | Repository hygiene and local audit-tooling gaps exist in this checkout. | `CLAUDE.md` is a dangling symlink to nonexistent `INSTRUCTIONS.md`; `scripts/check-audit.mjs` is absent from the repo (`MESH_CARD_PROJECT_TRACKER.md:231`); top audit header (`MESH_CARD_AUDIT.md:6-8`) still lists `2026-10-25` and commit `ec2d3544`. | Local instruction lookup and standard audit-check commands fail or mislead agents. | Repair or remove the dangling `CLAUDE.md` symlink and document the audit-checker path in a subsequent implementation phase. | fix in next phase |

## PM-5. Completion checklist
- [x] All five `MESH_CARD` project documents and owning source/config/test files inspected
- [x] Live test baseline and plugin validation recorded (`482/482` tests pass; `plugin-check` pass)
- [x] Context for `"Inspect card rendering on dark dashboard at 360px mobile viewport"` documented
- [x] Zero source code modified in Phase 1
- [x] Preposition rule verified across all new sentences
