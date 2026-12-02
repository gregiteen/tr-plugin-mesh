# MESH_CARD — Project Tracker

> **Project Prefix**: `MESH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Audit Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_AUDIT.md`
> **PRD Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_PRD.md`
> **Architecture Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_ARCHITECTURE.md`
> **Plan Reference**: `docs/projects/in-progress/MESH_CARD/MESH_CARD_DEVELOPMENT_PLAN.md`

---

## 1. Project Overview
Maintain and verify `<tr-mesh-card>` as a bespoke, tokenized mesh topology console with zero validator warnings.

## 2. Phase 0 — Audit & Discoveries
- [x] Complete mesh card audit (`MESH_CARD_AUDIT.md`)
- [x] Verify complete tokenization in `ui/card.js`
- [x] Verify capability scaffold isolation (capability/index.mjs passes all scaffold rules)
- [x] Confirm clean validator status in `record.mjs`

## 3. Phase 1 — P0 & P1 Remediation
- [x] Author PRD, ARCHITECTURE, and DEVELOPMENT_PLAN
- [x] Confirm `--face-*` properties match Electric Cyan specifications
- [x] Confirm unit test coverage in `npm test` (345/345 pass)

## 4. Phase 2 — Verification & Gate Enforcement
- [x] Run `npm test` across all 30 test files (345 tests pass)
- [x] Run `record.mjs` to verify zero errors and zero warnings (27 passed, 0 warnings)
- [x] Confirm no sentences end with prepositions in document files

---

## 5. Action Log
| Timestamp (UTC) | Agent | Action Description | Outcome |
|---|---|---|---|
| 2026-10-25T19:12:40Z | Antigravity | Authored initial MESH_CARD_AUDIT.md | Complete |
| 2026-10-25T19:12:55Z | Antigravity | Authored PRD, ARCHITECTURE, and DEVELOPMENT_PLAN | Complete |
| 2026-10-25T19:13:15Z | Antigravity | Authored MESH_CARD_PROJECT_TRACKER.md | Initialized |
| 2026-10-25T19:13:20Z | Antigravity | Executed npm test and record.mjs | 345/345 tests pass, 27/27 passed in validator, 0 warnings |
| 2026-11-02T07:54:29Z | Claude Code | NR: `total-recall recall` (mesh resolution, mini test node), `context … --action read,edit,test`, `tr-preflight --ack` | context ready:true; preflight receipt recorded |
| 2026-11-02T07:58:00Z | Claude Code | NR: read `src/core/mesh.mjs`, `src/cli/mesh.mjs` whole; searched callers of `findMeshNode`, `execMeshCommand`, `setMeshNodeAccess`, `headscaleFetch(`; compared live `mesh nodes` with `tailscale status --json` | Root cause: resolver keys only on DNSName; Tailscale `HostName` and registry names/ids never matched outside the `ssh` fallback |
| 2026-11-02T07:58:30Z | Claude Code | NR: baseline `npm test` on Gregorys-Mac-mini.local at a332783 (+ prior uncommitted pin/surface edits) | rc=0; node:test 39/39, vitest 30 files 318/318 |
| 2026-11-02T08:00:00Z | Claude Code | NR: checked upstream Headscale `gen/client/v1/client.gen.go` `Node` and Tailscale `ipnstate.PeerStatus` field docs | `id` is a string; `name` = client hostname; `HostName` not unique |
| 2026-11-02T08:01:12Z | Claude Code | NR: appended workstream audit to `MESH_CARD_AUDIT.md`; `check-audit.mjs` failed on the pre-existing header (hash in backticks), fixed the format in both headers | `check-audit.mjs` ok |
| 2026-11-02T08:05:00Z | Claude Code | NR: appended workstream sections to PRD, ARCHITECTURE, DEVELOPMENT_PLAN and this tracker | Docs complete before code |
| 2026-11-02T08:06:00Z | Claude Code | NR-1–NR-5: `src/core/mesh.mjs` (`os_hostname`/`ips` on nodes; `matchMeshNode`, `resolveMeshNode`; `findMeshNode` delegates; `execMeshCommand` and `setMeshNodeAccess` use the resolver), `src/cli/mesh.mjs` (`ssh` fallback copy removed; `access`, `access discover`, `ping` use the resolver; `ping` self check via `isSelfNode`), `src/server/routes/mesh.mjs` (409 for `node-ambiguous`) | `node --check` clean |
| 2026-11-02T08:07:00Z | Claude Code | NR-6: added `src/core/mesh-resolve.spec.mjs`, `src/cli/mesh-resolve.spec.mjs`; added cases to `src/core/mesh.spec.mjs` and `src/server/routes/mesh.spec.mjs`; repointed the CLI `ping` spec from `findMeshNode` to `resolveMeshNode` | Touched specs 83/83 pass |
| 2026-11-02T08:07:30Z | Claude Code | NR-6: ran the new specs against unfixed `HEAD` (git archive export in scratch, removed afterwards) | 40 of 41 fail; CLI failures show the live error `No mesh node matches "portfolio-site"`; the one pass is `ssh` by registry-only name, the path the old fallback covered |
| 2026-11-02T08:08:00Z | Claude Code | NR-7: full `npm test` on Gregorys-Mac-mini.local | rc=0; node:test 39/39; vitest 32 files 361/361 |
| 2026-11-02T08:08:30Z | Claude Code | NR-7: live via installed plugin (symlink to this checkout): `mesh exec portfolio-site hostname`, `mesh exec 1 hostname`, `mesh exec cloud hostname`, `mesh exec 100.64.0.1 hostname`, `mesh ssh portfolio-site hostname`, `mesh access portfolio-site`, `mesh ping portfolio-site` | exec/ssh print `mail` (exec CLI rc 0); access `root@100.64.0.1` complete; ping 122 ms ICMP |
| 2026-11-02T08:08:45Z | Claude Code | NR-7: live self refusal: `mesh exec macmini`, `mesh exec 2`, `mesh ssh 2`, `mesh ping 2`; `mesh exec localhost` | exec/ssh refused as this machine (rc 1); ping reports local node; `localhost` resolves to the iPhone and stops at "No login account recorded" |
| 2026-11-02T08:09:09Z | Claude Code | `total-recall remember fact … --project` (slug `mesh-node-references-shared-resolver`) | Saved; surfaces compiled, no tracked file changed |
| 2026-11-02T08:10:00Z | Claude Code | NR-8: committed the workstream locally on `main` (source, specs, `docs/projects/`); left out the prior uncommitted pin bump (`package.json`, `package-lock.json`), compiled surfaces (`.cursorrules`, `.cursor/rules/total-recall.mdc`) and untracked `.agent/`, which other work owns | Not pushed, not released: waiting for Greg |
| 2026-11-02T08:40:00Z | Claude Code | NR-8: Greg approved in this session ("Yes, release 0.2.6"; "Commit it" for `.agent/skills`). Found npm 0.2.5 published from a332783 with no `v0.2.5` tag and `plugin.json` left at 0.2.4 | Release is 0.2.6; tag v0.2.5 added at a332783 |
| 2026-11-02T08:42:00Z | Claude Code | NR-8: bumped `package.json`, `package-lock.json`, `plugin.json` to 0.2.6; `total-recall compile` refreshed surfaces (mesh v0.2.6) | Surfaces current |
| 2026-11-02T08:44:00Z | Claude Code | NR-8: release gates on Gregorys-Mac-mini.local: `npm test`; `npm pack --dry-run` | rc=0; node:test 39/39, vitest 361/361; 57 files, no specs/tests/docs/.agent |
| 2026-11-02T08:45:00Z | Claude Code | NR-8: found Total Recall `pruneReplacementArchives` follows symlinks, so `plugin install --replace` over a linked install would delete the linked checkout's `node_modules`; the mini's link is left as is (it already serves the release) | Raised as a follow-up for the total-recall repo |
| 2026-11-02T08:23:00Z | Claude Code | NR-8: commits `46eb51c` (track propagated `.agent/skills`) and `6824a48` (Release 0.2.6); tags `v0.2.5`→a332783, `v0.2.6`→6824a48; `git push origin main v0.2.5 v0.2.6` | rc=0; origin/main 6824a48, both tags on origin |
| 2026-11-02T08:24:40Z | Claude Code | NR-8: `npm publish` | `+ tr-plugin-mesh@0.2.6`; `npm view` 0.2.6 latest, gitHead 6824a48 |
| 2026-11-02T08:25:00Z | Claude Code | NR-8: Mac mini — install is a symlink to this checkout, left as is | `plugin info mesh` v0.2.6 valid; `mesh exec portfolio-site hostname` → `mail` (rc 0) |
| 2026-11-02T08:25:10Z | Claude Code | NR-8: MacBook — `total-recall plugin install https://github.com/gregiteen/tr-plugin-mesh.git --replace --global`, detached (the plugin runner kills `mesh exec` after 30 s) | rc=0; v0.2.6 from git, valid, express installed; from the MacBook `mesh exec portfolio-site hostname` → `mail` |
| 2026-11-02T08:25:10Z | Claude Code | NR-8: cloud droplet — same git-URL install, detached | Plugin files, deps and record written by 08:25 (`plugin info` v0.2.6 from git, valid); post-install recompile across the droplet's brains (Ollama embeddings) still running at 08:34, log `/tmp/mesh-0.2.6-install.log`; `mesh exec portfolio-site` refused as self, `mesh access 6` → `greg@100.64.0.6` |
| 2026-11-05T12:38:00Z | Antigravity | Audited live CLI integration: status/doctor/leader, verified 5 online mesh targets (`gregs-macbook-pro`, `macmini`, `cloud`), 400 tests pass (39 node:test + 361 vitest) | Verified live mesh card displays genuine mesh nodes and enrollment |

## ⏳ Phase 5: Live Visual Inspection & Release Gate
Goal: Verify live visual rendering on dark dashboard and obtain release approval.

- [ ] Inspect card rendering on dark dashboard at 360px mobile viewport
- [ ] Inspect card rendering on dark dashboard at 768px tablet viewport
- [ ] Inspect card rendering on dark dashboard at 1280px desktop viewport
- [ ] Confirm complete eradication of legacy template code and simulated state
- [ ] Await operator authorization for git push and npm package publication

## 🏗️ Workstream: Node resolution (`NODE_RESOLUTION`, 2026-11-02)
Goal: every name and id `mesh nodes` prints resolves in every command that takes a node, through one shared resolver, with the self-node refusal intact. Findings A-101 to A-107.

- [x] Audit the resolver and its callers; record the baseline (`MESH_CARD_AUDIT.md`, workstream audit)
- [x] PRD, ARCHITECTURE and DEVELOPMENT_PLAN workstream sections
- [x] NR-1: carry `os_hostname` and all addresses on nodes
- [x] NR-2: `matchMeshNode` / `resolveMeshNode`; `findMeshNode` delegates
- [x] NR-3: `execMeshCommand` and `setMeshNodeAccess` use the shared resolver
- [x] NR-4: CLI `ssh`, `access`, `access discover`, `ping` use it; `ssh` copy removed
- [x] NR-5: access route answers 409 for an ambiguous node
- [x] NR-6: tests for client hostname, registry-only name, registry id, ambiguity and self refusal across `exec`, `access`, `ssh`, `ping`
- [x] NR-7: full `npm test` on the Mac mini; `total-recall mesh exec portfolio-site hostname` against the installed plugin
- [x] NR-8: commit locally (push and release wait for Greg)

## Mesh CLI and transport acceptance — 2026-11-05

- [ ] ME-B01. Split leader status from leader pin authority and verify denied calls have no side effect. Verify enrollment output redaction and grant boundaries.
- [ ] ME-B02. Collect fresh peer and transport evidence for supported targets and current release. Include failures, distinct auth, no self-SSH and isolated helper packaging before card acceptance.

## Action Log

| Timestamp (UTC) | Agent | Action | Outcome | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-05T22:29:09Z | Codex | Audited the current plugin backend and CLI, ran the owner suite on the Mac mini, and updated the five project documents in order | 39 Node tests and 361 Vitest tests passed, exit 0. Runtime acceptance remains open. | [Audit](MESH_CARD_AUDIT.md) |
| 2026-11-05T23:48:21Z | Codex | Separated read-only leader status from write pinning and prevented preauthorization keys in JSON or nonterminal output. Verified typed positional pin input against the current core manifest validator. | Mesh 0.2.8, disposable Mac mini `npm test` exit 0. 40 Node and 363 Vitest tests passed. Live peer/grant and release receipts remain open. | `src/cli/mesh.mjs`, `src/cli/mesh.spec.mjs`, `plugin.json` |

## ME-UI · Mesh Home and SSSS operation blocks

- [x] Package native Home, root design, and Auth presence.
- [x] Cover all 21 operations with owner-authored SSSS blocks.
- [x] Verify owner tests, contracts, package, and read-only Home in the isolated checkout.

| Timestamp (UTC) | Agent | Action | Outcome | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-08T09:16Z | Codex | ME-UI owner validation | 41 Node tests, 363 Vitest tests, 28 candidate manifest and Home checks, and all 20 SSSS blocks passed. The blocks bind 45 fields across 21 operations. The offline package contains the root design, Home, credential panel, and all 20 blocks. | `npm test`, `record.mjs . --manifest --home`, `total-recall ssss validate`, `npm pack --dry-run --offline` |
| 2026-11-08T09:16Z | Codex | ME-UI live read verification | A 380-pixel sandboxed Chrome frame rendered five members from six records and five fleet views. The real owner reported verified control, local connectivity, and the Auth presence boolean. The ladder separated Control, Path, Login, and Run. A design token change applied in place. Additional CLI reads verified login, ping, policy, enrollment, presence, and provisioning fields. Write results were traced to owner handlers and isolated tests. | [Network atlas](../../../../ui/chunks/network-atlas.md), [Mesh Home](../../../../ui/home.js) |

## Focused operator blocks — 2026-11-08

- [x] Author and validate focused operator blocks and verify installed safe workflows.

| Timestamp (UTC) | Agent | Action | Outcome |
| --- | --- | --- | --- |
| 2026-11-08T23:05Z | Codex | Audited authenticated dashboard read and installed chunk catalog | 20 blocks, no missing operations or catalog diagnostics. The local read returned exit 0. |
| 2026-11-08T23:16Z | Codex | Validated 22 blocks, verified package contents and exercised the installed dashboard runner | Installed control status was verified, locally enrolled and connected. Status and the independent roster returned five nodes. Four were online and one was offline. Every declared operation remains covered with zero catalog diagnostics. |

## ✅ Phase 6: Local quick-start verification

- [x] Link the [owner quick start](../../../../README.md#quick-start) and record the captured local scenario in [Local quick-start evidence](evidence/local-quick-start.md).

## Action Log

| Timestamp (UTC) | Agent | Action | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-21T07:54:46Z | Codex | Verified and linked the local quick start | Exit 0, 2 passed. The tests confirmed host-free imports and check-only lifecycle evaluation through the injected runner. Installed `total-recall mesh --help` exits 1 at Auth bootstrap. Owner `node cli.mjs --help` exits 1 without an explicit Total Recall host runtime. The Home fixture suite exits 1 for missing `jsdom`. No unlock, install, peer connection, or network request was performed by the captured fixture. | [Local quick-start evidence](evidence/local-quick-start.md) |

## 🏗️ Workstream: Command budgets and dispatch resolution (`COMMAND_BUDGETS`, 2026-11-29)
- [x] Audit and baseline (`MESH_CARD_AUDIT.md`, CB-1 to CB-14)
- [x] PRD, ARCHITECTURE and DEVELOPMENT_PLAN sections
- [x] CB-1: `exec --timeout` and its runner budget
- [x] CB-2: concurrent `doctor` probes
- [x] CB-3: `ping`, `file`, `dispatch` budgets
- [x] CB-4: `dispatch` resolves through the shared resolver
- [x] CB-5: specs, full suite and `record.mjs` on the Mac mini
- [x] CB-6a: commit, tag and publish 0.3.5 (`95eeca7`, npm 0.3.5)
- [x] CB-7: `exec --detach`, `job`, backgrounding refusal; release 0.3.6
- [x] CB-6b: total-recall bundle and every machine (bundle carried as Mesh 0.3.7 in total-recall 3.52.4)

| Timestamp (UTC) | Agent | Action | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-29T17:33Z | Claude Code | Preflight and context in total-recall and tr-plugin-mesh; re-checked the 0.2.6 follow-ups against current code | Runner honors declared `timeout_ms` (default 30 s); `exec` declares none; `dispatch` pre-check bypasses the resolver | `plugin-runner.mjs:18,88-89`; `presence.mjs:48-50` |
| 2026-11-29T17:38Z | Claude Code | Baseline `npm test` on Gregorys-Mac-mini.local at b81a44d + uncommitted tree | rc=0; node:test 43/43; vitest 364/364 | scratchpad `mesh-baseline-1129.log` |
| 2026-11-29T17:40Z | Claude Code | Wrote the CB workstream in all five documents | `check-audit.mjs` ok | this file |
| 2026-11-29T17:42Z | Claude Code | CB-1 to CB-4: `plugin.json` budgets (exec 600 000, doctor 60 000, ping 120 000, file 60 000, dispatch 120 000); `exec --timeout` (1-590 s, leading only); concurrent `doctor`; `dispatchMesh` through `resolveMeshNode`/`isSelfNode`; skill documents the budget | Touched specs 51/51 | `src/cli/mesh.mjs`, `src/core/presence.mjs`, `skills/mesh/SKILL.md` |
| 2026-11-29T17:45Z | Claude Code | CB-5: full `npm test` and `record.mjs` (with `TOTAL_RECALL_BIN`) on Gregorys-Mac-mini.local at 0.3.5 | rc=0; node:test 43/43; vitest 33 files 381/381; record 41 passed, 0 failed, 0 warnings | scratchpad `mesh-035.log` |
| 2026-11-29T17:44Z | Claude Code | CB-6a: committed `a271112` (earlier agent work) and `95eeca7` (0.3.5), tag `v0.3.5`, `total-recall git push origin main v0.3.5`, `npm publish` | pushed; `+ tr-plugin-mesh@0.3.5` | git, npm |
| 2026-11-29T17:46Z | Claude Code | Greg: "fix the workarounds so u cant use". Saved global rule `close-workarounds-at-the-source`; added CB-105, CB-106 | Docs before code | this file |
| 2026-11-29T17:51Z | Claude Code | CB-7: `backgroundsItself`, `startMeshJob`, `readMeshJob`; `exec --detach`; `job`; refusal in `execMeshCommand` behind a module-private launch symbol; `remote-job` block; skill | Live from source: droplet job (`setsid`) and MacBook job (`nohup`) outlived the session and reported exit 4 with their hostnames, then `--remove` | `src/core/mesh.mjs`, `src/cli/mesh.mjs` |
| 2026-11-29T17:53Z | Claude Code | Full `npm test` and `record.mjs` at 0.3.6 on Gregorys-Mac-mini.local | rc=0; node:test 43/43; vitest 417/417; record 42 passed, 0 failed, 0 warnings | scratchpad `mesh-036.log` |
| 2026-11-29T19:35Z | Claude Code | CB-6b: Mac mini runs 0.3.6 installed through `plugin install` (record true: local source, current hash); MacBook and droplet run 0.3.7 from git, installed as mesh jobs (exit 0). total-recall 3.52.4 bundles Mesh 0.3.7. On the mini's installed 0.3.6, `mesh exec portfolio-site 'nohup sleep 1 &'` is refused with the `--detach` hint and `mesh exec portfolio-site --timeout 45 'sleep 35; hostname'` returns `mail`. | Verified on all three machines | live CLI |

- 2026-12-01T21:04:21Z — Codex verified SSSS 0.14.8 and the repaired scaffold on the Mac mini. The first gate run found the development dependency tree missing. Restored it from the lockfile, registered the checkout with System Monitor and passed the configured gates.

## Home Wi-Fi Mesh closeout

- [x] Read the original Metaharness task and completed Explorer and Architect receipts. Preserve the earlier failed stage and skipped verification.
- [x] Confirm direct MacBook-to-Mini transport and existing MagicDNS health. Preserve the cloud receipt for off-LAN service access. [Audit](MESH_CARD_AUDIT.md#path-observations)
- [x] Record the decision to keep the router outside the mesh and require a demonstrated, authorized LAN-only destination before considering a route. [Architecture](MESH_CARD_ARCHITECTURE.md#home-wi-fi-mesh-architecture)
- [x] Check the five edited paths, added internal links and anchors, whitespace and audit structure in the Mac mini checkout.
- [ ] Pin the five-file documentation commit and retain the full Mac mini gate report and exit status for that SHA. [Plan](MESH_CARD_DEVELOPMENT_PLAN.md#home-wi-fi-mesh-verification-plan)
- [ ] Retain a different-family Metaharness Verifier verdict for the same SHA and parent range.
- [ ] Live DERP or peer-relay failover on a designated test pair. The configured public DERP map and direct peer observations establish separate facts.
- [ ] Resolve gateway make, model and firmware, guest/VLAN isolation, offline peer paths, and other application or public-service paths when those paths are in scope.
- [ ] Decide whether to add the named-peer path observation proposed in the original pipeline. [PRD](MESH_CARD_PRD.md#home-wi-fi-mesh-acceptance)

## Action Log

| Timestamp (UTC) | Agent | Action | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-12-02T02:01:54Z | Metaharness | Ended the original home Wi-Fi pipeline | Explorer and Architect completed. Antigravity Implementer could not read preflight stdin (`EAGAIN`). Verifier skipped. No documentation commit or gate. | Job `mx5gwovq-c9a3a0ed` |
| 2026-12-02T02:08:15Z–02:10:03Z | Codex | Read the original task and receipts, selected the existing Mesh owner project, and compared current official Tailscale and Headscale references | Confirmed the 8 ms on-link Wi-Fi observation, 7 ms Architect repeat, off-LAN health, listener binding and empty Headscale route list. The first fresh probe attempt stopped while locating the target in the receipt and issued no requests. | [Audit](MESH_CARD_AUDIT.md#source-receipts) |
| 2026-12-02T02:10:03Z | Codex | Ran the bounded MacBook peer ping and the proxy-free MagicDNS health request through Mesh | Direct IPv4 at 4 ms. HTTP 200, mesh connected address matched, zero redirects, both exits 0. No network settings changed. | [Path observations](MESH_CARD_AUDIT.md#path-observations) |
| 2026-12-02T02:10:22Z | Codex | Imported the isolated checkout's tracked quality configuration into its SSSS record, then ran the full baseline on the Mac mini | `c619eae43fd4ffb411d620c33d8ba3f2de656d33`. Test exit 0. Node 43/43 and Vitest 420/420. | `total-recall code-quality report --json` and `.agent/skills/code-quality/reports/latest.txt` in the isolated checkout |
| 2026-12-02T02:13Z | Codex | Added the home Wi-Fi workstream to the existing five Mesh documents | Preserved verified behavior, decision, rollback conditions and open acceptance. | [Plan](MESH_CARD_DEVELOPMENT_PLAN.md#home-wi-fi-mesh-verification-plan) |
| 2026-12-02T02:14Z | Codex | Checked the documentation diff in the isolated Mac mini checkout | Five expected paths. All 19 added internal links resolved. `total-recall git diff --check` and the project audit checker exited 0. | Metaharness implementer receipt in job `mx5hfste-2a064f6f` |

The post-commit evidence for this entry belongs to Metaharness job `mx5hfste-2a064f6f`. Use its commit, gate report and Verifier verdict together. A result for a different SHA leaves the corresponding acceptance item open.
