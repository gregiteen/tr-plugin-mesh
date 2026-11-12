# MESH_CARD — Audit

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Status**: Complete
> **Audited commit**: ec2d3544256eb20235b2a0c4f83733075c3db73e

---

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
