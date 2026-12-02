# MESH_CARD — Development Plan

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`
> **PRD Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_PRD.md`
> **Architecture Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_ARCHITECTURE.md`

---

## 1. Overview
This plan defines the milestones for establishing project management documentation for `<tr-mesh-card>`, verifying test execution, and preserving clean validator marks.

## 2. Work Breakdown

### Phase 1: Documentation & Governance
- **Task 1.1**: Initialize the 5-file project set in `docs/projects/in-progress/MESH_CARD/`.
- **Task 1.2**: Align `ui/DESIGN.md` with active `--face-*` properties and screen hierarchies.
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

1. Fix and verify command effects and denied mutation for leader, grants and enrollment, including read-only card requests.
2. Exercise supported CLI and route paths from the Mac mini with disposable input and a separately authorized mesh acceptance. Verify status and actual remote exits separately.
3. Verify the listed capability exports in a host-free consumer, then compare card output with the installed CLI.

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

## Home Wi-Fi Mesh verification plan

1. Use the original Metaharness task and stage receipts. Preserve the source, observation time, probe, result and coverage limits in the [audit](MESH_CARD_AUDIT.md#home-wi-fi-mesh-audit).
2. Confirm the working path with the bounded MacBook peer ping and one MagicDNS health request through Mesh. Use the saved cloud-to-Mini receipt for off-LAN coverage. Keep induced relay failover open until a designated test pair is available.
3. Deliver a documentation commit restricted to the five `MESH_CARD` files from the isolated Mac mini checkout. Verify added internal file links and anchors, run `total-recall git diff --check`, and validate the existing project structure with `check-audit.mjs`.
4. Identify the exact harness-created documentation commit. Check changed paths and whitespace across `PARENT_SHA..TESTED_SHA`. Run `total-recall code-quality run --tier full` on that clean SHA on the Mac mini. Retain the gate report, actual command exit and suite totals.
5. Give a Metaharness Verifier from a different model family the exact range, original task and probe receipts. Ask it to check the five-file scope, primary evidence, endpoint redaction, acceptance and open items. Use the [tracker](MESH_CARD_PROJECT_TRACKER.md#home-wi-fi-mesh-closeout) and retain the post-commit verdict and gate evidence separately so the tested commit stays fixed.

If a later request authorizes a specific route, record the destination, peers, port and demonstrated need. Verify independent management access and save existing advertisements, approvals and policy before any change. Stage the smallest route under narrow access, verify the authorized path and denial from a test peer outside the scope, and verify existing management and service paths. To roll back, withdraw only the new advertisement, restore prior approval and policy, and verify the route is gone and the prior paths work. No route or service-origin change is scheduled for this closeout.
