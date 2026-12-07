# MESH_CARD — Development Plan

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`
> **PRD Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_PRD.md`
> **Architecture Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_ARCHITECTURE.md`

---

## Plugin interface policy (2026-12-07)

Plugin Homes ARE the VibeBrain Remote interfaces. A plugin Home is the root `DESIGN.md`, the owner Home and panel (`ui/home.js`, `ui/panel.js`), and the composable SSSS UI blocks (`ui/chunks/*.md`). Plugin cards are NEVER customized: this project keeps no `ui/card.js`, no `<tr-mesh-card>` element and no `--face-*` token block. The tokens live in the root `DESIGN.md`. Audit 2026-12-07 against the source: `ui/` holds only `home.js`, `panel.js`, `chunks/`, `LOGO.md` and `logo.svg`, and no card source exists. Every card task or spec below is retired as superseded by the Home and SSSS blocks. Historical rows stay as history. CLI, Auth, Home, SSSS block, test and daemon work stays in force.

## VibeBrain Remote W6

1. Package the Mesh registry and its lock. Validate node writes through the registry. Auth ships the device type.
4. Second pass: restore host envelope preparation in the write path, add the Remote handoff with a stated refusal, and apply the coordinator's type correction with examples checked by `total-recall ssss validate`.
2. Preserve the live stable node ID through inventory. Bind the roster block to the existing native design and add the Remote link with a fixed path and encoded query value.
3. Cover legacy and valid records, invalid input, registry drift and roster navigation. Recheck the two discovery results, run the repository's suite on the Mac mini and record the observed outcomes.

## 1. Overview
This plan defines the milestones for project documentation, test execution and clean validator marks for the native Mesh Home, SSSS blocks, CLI and daemon. Card work is retired.

## 2. Work Breakdown

### Phase 1: Documentation & Governance
- **Task 1.1**: Initialize the 5-file project set in `docs/projects/in-progress/MESH_CARD/`.
- **Task 1.2** (retired 2026-12-07): card `--face-*` alignment. Superseded by the root `DESIGN.md`.
- **Task 1.3**: Confirm test execution and verification.

### Phase 2: Quality & Gate Verification
- **Task 2.1**: Run `npm test` across all 30 unit and integration test suites.
- **Task 2.2**: Run `record.mjs` to ensure 27/27 pass with zero warnings.
- **Task 2.3**: Verify strict adherence to the preposition prohibition rule across documents.

## 3. Risk Mitigation
- **Transport timeouts**: Ensure asynchronous probes display pending states without blocking the UI thread.
- **Isolation**: Verify capability independence without Total Recall runtime couplings.

---

## Workstream: node resolution (`NODE_RESOLUTION`, 2026-11-02)
- **Task NR-1** (A-102): carry `os_hostname` and all Tailscale addresses through `normalizeNode` and `enrichPeerWithEntity`.
- **Task NR-2** (A-101, A-104, A-105, A-106): add `matchMeshNode` and `resolveMeshNode` in `src/core/mesh.mjs`; make `findMeshNode` delegate.
- **Task NR-3** (A-101): route `execMeshCommand` and `setMeshNodeAccess` through `resolveMeshNode`; map coded errors to `node-not-found` / `node-ambiguous` in `setMeshNodeAccess`.
- **Task NR-4** (A-101, A-103): CLI `ssh`, `access <node>`, `access discover <node>` and `ping <node>` use `resolveMeshNode`; delete the `ssh` registry copy.
- **Task NR-5** (NR-FR-7): access route answers 409 for `node-ambiguous`.
- **Task NR-6** (A-107): resolver unit tests; CLI tests for `exec`, `access`, `ssh`, `ping` by client hostname, registry-only name and registry id; ambiguity; self refusal; route 409.
- **Task NR-7**: full `npm test` on the Mac mini; run `total-recall mesh exec portfolio-site hostname` against the installed plugin (on the mini `~/.agent/skills/total-recall/plugins/mesh` is a symlink to this checkout, so the installed plugin is the working tree and no reinstall is involved).
- **Task NR-8**: commit locally; no push or release without Greg's explicit word.

### Risks
- **Wrong-machine exec** from non-unique client hostnames — mitigated by ambiguity refusal (NR-FR-4).
- **Stale vault records sharing a reused address** — live and registry candidates win within a tier.
- **Credential prompts in loops** (`access sync`, `ensureMeshNodeEntities`) — registry asked only on a local miss; those loops pass names the local daemon already knows.

## Mesh CLI and transport acceptance — 2026-11-05

1. Fix and verify command effects and denied mutation for leader, grants and enrollment, including read-only Home requests.
2. Exercise supported CLI and route paths from the Mac mini with disposable input and a separately authorized mesh acceptance. Verify status and actual remote exits separately.
3. Verify the listed capability exports in a host-free consumer, then compare Home output with the installed CLI.

## ME-UI · Mesh Home and SSSS operation blocks

1. Move the five fleet views into the native Home and retire the legacy card. Publish and package the root design.
2. Add the read-only token presence command and show control, local, fleet, and Auth observations independently. Mark enrollment key output sensitive, request execution checks explicitly, and use Antigravity for Google harness probes.
3. Hand-author SSSS page blocks covering the 21 declared operations. Verify structured bindings with live read results or existing isolated tests and owner handlers.
4. Run the owner tests, candidate manifest and native host checks, standalone SSSS validation, an offline package listing, and a read-only browser preview on the Mac mini.

## Focused operator blocks — 2026-11-08

Author distinct blocks for local enrollment, verified control, fleet observations and SSH. Validate them through the installed owner and run the package's existing tests. Exercise safe installed workflows and record separate evidence for any unavailable provider path.

## Local quick-start evidence — 2026-11-21

1. Compare installed discovery with the owner command source.
2. Document a safe first check and an actionable second workflow.
3. Record the observed output and scope in [Local quick-start evidence](evidence/local-quick-start.md) and verify the relative links.

## Command budgets and dispatch resolution — 2026-11-29 (`COMMAND_BUDGETS`)
- **CB-1** (CB-101): `exec --timeout <seconds>`; `plugin.json` `exec.timeout_ms` 600 000.
- **CB-2** (CB-102): `doctor` probes concurrently; `doctor.timeout_ms` 60 000.
- **CB-3** (CB-103): `ping` 120 000, `file` 60 000, `dispatch` 120 000.
- **CB-4** (CB-104): `dispatchMesh` resolves through `resolveMeshNode` and `isSelfNode`.
- **CB-5**: specs for each; full `npm test` and `record.mjs` on the Mac mini.
- **CB-6**: commit the earlier uncommitted work in its own commits; release 0.3.5 through `total-recall git`; publish; carry into the total-recall bundle; propagate and verify on every machine.
- **CB-7** (CB-105, CB-106): `exec --detach`, `job` (manifest, CLI, core), backgrounding refusal in `execMeshCommand`, specs, skill; release 0.3.6.

## Host config startup bindings — 2026-12-03 (`HOST_CONFIG_STARTUP`)

1. Keep the completed HCS audit finding and HCS requirements as the implementation authority.
2. Change config to expose an allowlisted lazy view of only the three runtime values Mesh uses; update Mesh consumers to read those values at use time. Remove every API key/token export.
3. Change all host-runtime re-export shims and Auth-backed credential readers to defer namespace property reads. Defer the `_shared` brain directory read and `ssss-kernel-bridge` host operations as well.
4. Add a Vitest regression using a proxy host namespace that throws on eager property access, and assert credential names are not exposed.
5. Run the regression and the complete `npm test` on Node.js v26.14.0. Review test side effects and update the tracker with actual exit codes and counts.

## Owner CLI startup regression — 2026-12-04 (`CLI_STARTUP`)

Based on audit finding CLI-101, PRD requirements CLI-FR-1 through CLI-FR-4, and the architecture above.

1. Replace the named `brainDir` import in `cli.mjs` with the default runtime config import; defer property access to the existing grants, token status, and token set branches.
2. Add a focused automated test that loads the real owner `cli.mjs` module and invokes its help path.
3. Run the focused owner regression, then the linked `total-recall mesh --help` smoke, then `total-recall code-quality plugin-check`, serially and without installing dependencies.
4. Record exact command results in the tracker, commit the verified changes locally through `total-recall git`, and do not push.

## Local node reported offline — 2026-12-04 (`MESH_SELF`)

Based on audit findings SELF-101 and SELF-102, PRD requirements SELF-FR-1 through SELF-FR-5, and the architecture above.

1. **SELF-1** (SELF-101): add `ensureMeshStatus()` to `src/core/mesh.mjs` and await it at every async entry point, CLI command and `/api/mesh` route listed in the architecture.
2. **SELF-2**: update spec mocks for the asynchronous read (`execFile` in `src/cli/mesh-resolve.spec.mjs`; `ensureMeshStatus` on the `mesh.mjs` mocks in `presence.spec.mjs` and `mesh-presence.spec.mjs`).
3. **SELF-3** (SELF-102): add `src/core/mesh-fresh-process.spec.mjs`, starting from an empty cache: self by short name, DNS name and IP resolves online; an offline peer stays offline; `meshStatus` reports the network available; the leader is elected. Prove it fails with the fix disabled.
4. **SELF-4**: full `npm test` on the Mac mini; live `total-recall mesh ping macmini --json`, `mesh ping 100.64.0.2 --json`, `mesh status` and `mesh ping chromebook --json`.
5. **SELF-5**: commit all working-tree changes (including the earlier asynchronous status refactor) through `total-recall git` and land per the push protocol.
