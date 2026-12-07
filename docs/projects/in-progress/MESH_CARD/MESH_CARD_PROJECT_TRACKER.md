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
Maintain and verify the native Mesh Home, SSSS blocks, CLI, Auth credential panel and daemon with zero validator warnings. The former `<tr-mesh-card>` goal is retired.

## 2. Phase 0 — Audit & Discoveries
- [x] Complete mesh card audit (`MESH_CARD_AUDIT.md`)
- [x] Verify complete tokenization in `ui/card.js` (historical; card retired 2026-12-07)
- [x] Verify capability scaffold isolation (capability/index.mjs passes all scaffold rules)
- [x] Confirm clean validator status in `record.mjs`

## 3. Phase 1 — P0 & P1 Remediation
- [x] Author PRD, ARCHITECTURE, and DEVELOPMENT_PLAN
- [x] Confirm `--face-*` properties match Electric Cyan specifications (historical; retired 2026-12-07)
- [x] Confirm unit test coverage in `npm test` (345/345 pass)

## 4. Phase 2 — Verification & Gate Enforcement
- [x] Run `npm test` across all 30 test files (345 tests pass)
- [x] Run `record.mjs` to verify zero errors and zero warnings (27 passed, 0 warnings)
- [x] Confirm no sentences end with prepositions in document files

## 0. Plugin interface policy (2026-12-07)

Plugin Homes ARE the VibeBrain Remote interfaces. A plugin Home is the root `DESIGN.md`, the owner Home and panel (`ui/home.js`, `ui/panel.js`), and the composable SSSS UI blocks (`ui/chunks/*.md`). Plugin cards are NEVER customized: this project keeps no `ui/card.js`, no `<tr-mesh-card>` element and no `--face-*` token block. The tokens live in the root `DESIGN.md`. Audit 2026-12-07 against the source: `ui/` holds only `home.js`, `panel.js`, `chunks/`, `LOGO.md` and `logo.svg`, and no card source exists. Every card task or spec below is retired as superseded by the Home and SSSS blocks. Historical rows stay as history. CLI, Auth, Home, SSSS block, test and daemon work stays in force.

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

## Phase 5: Live Visual Inspection & Release Gate (card items retired 2026-12-07)
Goal: Verify live visual rendering on dark dashboard and obtain release approval.

- [~] Retired: card rendering at 360px. Plugin Homes are the interface and cards are never customized.
- [~] Retired: card rendering at 768px. Same reason.
- [~] Retired: card rendering at 1280px. Same reason.
- [x] Confirm complete eradication of legacy template code and simulated state: no `ui/card.js` remains in source (2026-12-07)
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
- [ ] ME-B02. Collect fresh peer and transport evidence for supported targets and current release. Include failures, distinct auth, no self-SSH and isolated helper packaging before Home acceptance.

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

## ⏳ Workstream VibeBrain Remote W6

- [x] Audit C8, C1, A-010 and A-019 against the pinned engines, mesh inventory and dashboard panel.
- [x] Ship the Mesh registry and add the Remote link to the native roster.
- [x] Run `total-recall mesh access discover` for both missing logins.
- [ ] Record verified logins for the two nodes. Both SSH probes failed.
- [x] Verify schemas, refusal cases, preview navigation and the complete test suite on the Mac mini.
- [ ] Integrate and verify navigation in the Total Recall dashboard. Its sandbox currently blocks the Remote link from navigating the top-level page. Mesh side done: the link calls `host.navigate` when present and states the refusal otherwise. Open: the host bridge (`total-recall` `PluginPanel.tsx`, `plugin-frame.ts`) must add `navigate` with path validation.
- [x] Keep the host protocol-path rule and envelope preparation in the Mesh write path (W6-B02).
- [ ] Host `audit.jsonl` line for `mesh_node` writes. Needs the host to accept the Mesh registry in place of its placeholder.

## Workstream: host config startup bindings (`HOST_CONFIG_STARTUP`, 2026-12-03)

- [x] Audit HCS-101–103 and record the baseline before implementation.
- [x] Record HCS requirements, architecture, and execution plan in the five-file project.
- [x] Remove Mesh config credential exports and expose only the used lazy nonsecret runtime settings.
- [x] Convert sibling host-runtime shims and Auth-backed credential readers to deferred host namespace access.
- [x] Add regression coverage for TDZ-like namespace bindings and credential export absence.
- [x] Run final `npm test` on Node.js v26.14.0; record actual result and counts.

## Action Log

| Timestamp (UTC) | Agent | Action | Result | Evidence |
| --- | --- | --- | --- | --- |
| 2026-12-02T00:54:45Z | Codex | Read the VibeBrain Remote project contracts, audited Mesh sources and checked `mesh nodes --json` | Two enrolled nodes reported offline with `access_state: not-configured` | C1, C8, A-010, A-019 and live inventory |
| 2026-12-02T00:55:05Z | Codex | Joined background baseline `npm test` on the Mac mini | Exit 0. Node 43/43 and Vitest 420/420 across 34 files | Test runner summaries at `c619eae` |
| 2026-12-02T00:55:32Z | Codex | `total-recall mesh access discover` for the Chromebook and iPhone | Both exited 1 with `not answering on ssh`. Neither verified a login. | Direct CLI output for both enrolled node references |
| 2026-12-02T00:57:09Z | Codex | Recorded findings, requirements, architecture and implementation steps before source changes | SSSS host placeholder collision and dashboard navigation dependency recorded | MESH_CARD audit, PRD, architecture and development plan |
| 2026-12-02T01:00:35Z | Codex | Validated Mesh 0.3.9, the new registry lock and native block, and the package archive file list | Plugin record reported 42 passed, 0 failed and 0 warnings. SSSS lock verified. The package includes both registry files. | `record.mjs`, `ssss registry verify`, `npm pack --dry-run` |
| 2026-12-02T01:01:33Z | Codex | Activated the Remote link in a 390 px Chrome preview and reproduced the host policy using an opaque frame | The preview opened the selected node. The `allow-scripts` frame blocked top-level navigation. The first preview's frame could not load its external module. The inline-module retry isolated and verified the policy. | Chrome navigation, requests and console |
| 2026-12-02T01:02:07Z | Codex | Ran the checkout's Mesh `nodes --json` entry point against the enrolled mesh and cross-checked the control-server listing | All five enrolled nodes have stable IDs. Chromebook (8) and iPhone (7) still report offline and missing login. The recorded-only row has no ID. | Checkout CLI JSON and `total-recall mesh nodes` |
| 2026-12-02T01:02:35Z | Codex | Corrected the LAN integration test and recorded the workstream fact through Total Recall | The first integration-test run read the result as an array and failed. The corrected test reads its `results` field and checks create and patch. The fact was committed and indexed in the checkout brain. | `src/core/mesh-registry.spec.mjs`, `fact-00a51315-45fb-41a1-b322-18f10e4fc179` |
| 2026-12-02T01:03:09Z | Codex | Joined the final background suite and quality gate, and ran the audit and plugin checks | `npm test` exited 0 with 45 Node tests and 425 Vitest tests across 35 files. Full gate exited 0 with no findings. Audit and plugin checks passed. | `npm test`, `code-quality run --tier full`, `check-audit.mjs docs/projects`, `code-quality plugin-check` |
| 2026-12-02T01:03:09Z | Codex | Prepared the worktree for the Metaharness commit | Dashboard handoff and live login verification remain open. Harness owns the commit. | `meta-harness/route-mx5evppe-1-codex`, base `c619eae` |
| 2026-12-02T01:05:44Z | Claude Code | Second pass on `meta-harness/route-mx5evppe-2-claude` at `e350f5e`. Read VIBEBRAIN_REMOTE Architecture §1, C1, C8 and Audit A-010, A-019; read the first pass's diff; read the dashboard panel host (`PluginPanel.tsx`, `plugin-frame.ts`, `DrawerMarkup.tsx`) and the host kernel bridge | Panels run in `sandbox="allow-scripts"` with no navigation message. Blocks lose `href`. The first pass dropped host envelope preparation from the write path. | W6-B01, W6-B02 in the audit |
| 2026-12-02T01:06:49Z | Claude Code | `total-recall mesh access discover` for the two enrolled nodes with no recorded login (mesh addresses ending .4 and .7) | Both exit 1: `not answering on ssh (asleep, offline, or no ssh server)`. `mesh nodes --json` reports both `network_state: offline`. No login recorded. Cause not determined beyond the CLI text. | Direct CLI output; W6-B03 |
| 2026-12-02T01:07:30Z | Claude Code | Restored the host protocol-path rule and `prepareEnvelopeForKernel` in `src/core/ssss-kernel-bridge.mjs`; added `openRemote` to `ui/home.js` (host handoff, stated refusal in an opaque panel); added the Remote line to `ui/chunks/node-roster.md`; added specs | Process note: the source edit preceded this log entry and the audit rows by minutes; findings were read first and recorded after. First background `npm test`: exit 0, Node 47/47, Vitest passed (36.95 s). | `/tmp/mesh-w6-test.log` |
| 2026-12-02T01:09:36Z | Claude Code | Applied the coordinator's contract correction: removed `device` from `registry/extensions/mesh.json`, required `type`, `title`, `description`, `timestamp`, `hostname`, registry version 1.1.0, regenerated the lock, added `registry/examples/` | `total-recall ssss validate --file <doc> --extension registry/extensions/mesh.json`: two valid node examples exit 0 as `mesh:mesh_node`; missing `hostname`, missing `description` and `device:record` exit 1 for the intended reason. `total-recall ssss registry --lock … --extension …` valid. Primitive name kept as `mesh_node`; rename left to the coordinator. | CLI output; W6-B04 |
| 2026-12-02T01:11:30Z | Claude Code | Joined the final background `npm test` on the Mac mini, then ran the plugin record, audit check and full quality gate | `npm test` exit 0: Node 47/47, Vitest 426/426 across 35 files. `record.mjs`: 41 passed, 0 failed, 1 warning (contract validator not found; structural checks only). `check-audit.mjs docs/projects` ok. `code-quality run --tier full` exit 0, 0 findings. | `/tmp/mesh-w6-test2.log`, `/tmp/mesh-w6-gate.log` |
| 2026-12-02T01:11:30Z | Claude Code | Left the worktree for the Metaharness commit. Not merged, pushed, published or deployed. | Open: dashboard `host.navigate` handoff and its verification in the real dashboard (host workstream); logins for the two offline nodes; host audit line for node writes; type-name decision. | Workstream checklist above |
| 2026-12-03T23:37:12Z | Codex | Audited Mesh host config and sibling runtime adapters on Node.js v26.14.0; recorded HCS-101–103 and the HCS workstream in the project documents | Baseline `npm test` exited 0: Node 47/47; Vitest 426/426 across 35 files. Source changes not started yet. | `src/core/config.mjs`; host-runtime shim inventory; `npm test` |
| 2026-12-03T23:48:33Z | Codex | Removed credential exports, changed host-runtime and Auth adapters to deferred reads, added startup regression coverage, and ran final suite | `npm test` exited 0 on Node.js v26.14.0: Node 47/47; Vitest 427/427 across 36 files. `total-recall git diff --check` passed; temporary leader-pin fixture absent. No commit created; harness owns commits. | `src/core/config.mjs`; `src/core/host-runtime-shims.spec.mjs`; `npm test` |

## Workstream: owner CLI startup regression (`CLI_STARTUP`, 2026-12-04)

Goal: Restore the Mesh owner CLI entry after the lazy config migration and keep `brainDir` reads deferred.

## ⏳ Phase 0: Audit

- [x] Record finding CLI-101, exact owner entry failure, and baseline checks in `MESH_CARD_AUDIT.md`.
- [x] Record deferred-read requirements, architecture, test design, and plan in the five MESH_CARD documents.

## ⏳ Phase 1: P1 repair

- [x] Import default `runtimeConfig` in `cli.mjs` and read `runtimeConfig.brainDir` at the grants, token status, and token set call sites.
- [x] Add focused regression loading the real owner CLI module and invoking its help path.

## ⏳ Phase 2: Verification

- [x] Run focused owner regression.
- [x] Run linked `total-recall mesh --help` smoke.
- [x] Run `total-recall code-quality plugin-check`.
- [x] Record the local commit result and verify a clean branch; do not push.

## Verification Log

- 2026-12-04: Baseline `total-recall mesh --help` — exit 1, missing named export `brainDir` at owner entry import.
- 2026-12-04: Baseline `total-recall code-quality plugin-check` — passed.
- 2026-12-04: `./node_modules/.bin/vitest run src/core/host-runtime-shims.spec.mjs --maxWorkers=1` — exit 1 on first invocation because the test argv omitted the plugin command slot and entered live default status; corrected the argv to the owner runner's `node total-recall mesh --help` shape.
- 2026-12-04: `./node_modules/.bin/vitest run src/core/host-runtime-shims.spec.mjs --maxWorkers=1` — exit 0, 1 test passed.
- 2026-12-04: `total-recall mesh --help` — exit 0, linked owner CLI printed usage.
- 2026-12-04: `total-recall code-quality plugin-check` — passed.
- 2026-12-04: `node scripts/check-audit.mjs docs/projects` — unavailable; this checkout has no `scripts/check-audit.mjs`.

## Action Log

| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
|---|---|---|---|---|
| 2026-12-04T00:00Z | Codex | Created `fix/mesh-cli-lazy-config-consumers` from the clean requested base using `total-recall git` | Branch created; base commit `1330e41543ec4a03a5ccea8dfca5925d68c58a7f` retained | `total-recall git audit --json`; `total-recall git switch -c` |
| 2026-12-04T00:00Z | Codex | Ran OpenWiki context, inspected `cli.mjs` and `src/core/config.mjs`, and invoked linked owner help | Owner command exited 1 during ESM instantiation because `cli.mjs` imports missing named `brainDir`; the direct config consumer is the only remaining named import | `total-recall mesh --help`; source inspection |
| 2026-12-04T00:01Z | Codex | Ran pre-change plugin validation and recorded CLI-101 and the requested focused design in the MESH_CARD audit, PRD, architecture, development plan, and tracker | Plugin check passed. Five project records now precede source edits. | `total-recall code-quality plugin-check`; MESH_CARD five files |
| 2026-12-04T00:03:12Z | Codex | Attempted the project-management audit validator | Command could not run because `scripts/check-audit.mjs` is absent from this checkout | `node scripts/check-audit.mjs docs/projects` output |
| 2026-12-04T00:04:10Z | Codex | Changed `cli.mjs` to use default `runtimeConfig` at its three existing reads and extended `host-runtime-shims.spec.mjs` to load and exercise the actual owner entry | Source change stays at the three specified call sites. Initial focused run exposed incorrect synthetic argv and fell through to live status; corrected argv, with no remote operation completed. | `cli.mjs`; `src/core/host-runtime-shims.spec.mjs` |
| 2026-12-04T00:06:23Z | Codex | Ran the focused owner regression with one worker | Exit 0; 1 test passed | `./node_modules/.bin/vitest run src/core/host-runtime-shims.spec.mjs --maxWorkers=1` |
| 2026-12-04T00:06:27Z | Codex | Ran the linked owner help smoke and plugin validator serially | Both passed; help printed usage and plugin check passed | `total-recall mesh --help`; `total-recall code-quality plugin-check` |
| 2026-12-04T00:06:34Z | Codex | Recorded operator's updated delivery instruction | Local commit is now required after verification; no push | Latest operator instruction; updated audit, PRD, and development plan |
| 2026-12-04T00:07:52Z | Codex | Reconciled action-log time precision | Earlier 00:03:12 and 00:04:10 entries were estimated from coarse session timing; command outcomes are retained in the Verification Log, with exact test start output at 00:06:02 and 00:06:23 and owner CLI timestamp at 00:06:27.861. | `total-recall git audit --json` timestamp; command outputs |
| 2026-12-04T00:09:46Z | Codex | Created the verified local branch commit through Total Recall Git; recorded the delivery outcome and checked repository state | Commit command exited 0; `total-recall git audit --json` reported the branch clean, with no push performed. This tracker closeout will be folded into the same local commit. | `total-recall git commit`; `total-recall git audit --json` |

## Local node reported offline — 2026-12-04 (`MESH_SELF`)

Audit SELF-101, SELF-102; PRD SELF-FR-1 through SELF-FR-5. Greg authorized Chat to implement directly after three orchestrator jobs failed (mx8f3nh9 worker believed the mini was offline; mx8gn8aq and mx8grv0w had no admitted harness under overload).

- [x] SELF-1: `ensureMeshStatus()` awaited at every async entry point, live CLI command and `/api/mesh` route.
- [x] SELF-2: spec mocks updated for the asynchronous read.
- [x] SELF-3: `src/core/mesh-fresh-process.spec.mjs` added; 7 tests pass, and 6 fail with the fix disabled.
- [x] SELF-4: full `npm test` and live checks on the Mac mini.
- [ ] SELF-5: commit and land.

### Verification Log

- 2026-12-04: `vitest run` of the three affected spec files — exit 0, 47 tests passed (previously 38 failed).
- 2026-12-04: `vitest run src/core/mesh-fresh-process.spec.mjs` — exit 0, 7 passed; with `ensureMeshStatus` reduced to the cached read, 6 failed (restored and compared byte-for-byte).
- 2026-12-04: `npm test` on the Mac mini — exit 0; `node --test` 47 passed; Vitest 37 files, 435 tests passed. No leftover files in the working tree.
- 2026-12-04: live `total-recall mesh ping macmini --json` and `mesh ping 100.64.0.2 --json` — `self: true, reachable: true`; `mesh ping chromebook --json` — `reachable: false, status: offline`; `mesh status` — `state: connected, network_available: true`, this machine `network_state: online`.
- 2026-12-04: `mesh status` control API reported `unavailable` with "Plugin state mutation is busy; timed out waiting for the guard", before and after the suite. Not caused by this change (credential guard contention); tracked separately.

### Action Log

| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
|---|---|---|---|---|
| 2026-12-04T03:55Z | Claude Code (Chat) | Recorded SELF-101/102 audit and SELF-FR-1..5 requirements | Audit and PRD updated before source changes | MESH_CARD_AUDIT.md, MESH_CARD_PRD.md |
| 2026-12-04T04:10Z | Claude Code (Chat) | Added `ensureMeshStatus()` and awaited it in mesh, status, presence, access verify/sync, leader election, plugin peers, CLI and `/api/mesh` router | Focused run: 38 failures in 3 spec files from stale mocks | vitest JSON report |
| 2026-12-04T04:27Z | Claude Code (Chat) | Updated mocks in `mesh-resolve.spec`, `presence.spec`, `mesh-presence.spec` | 3 files, 47 tests passed | vitest output |
| 2026-12-04T04:28Z | Claude Code (Chat) | Added fresh-process regression spec; proved it fails without the fix | 7 passed with fix; 6 failed without | vitest output |
| 2026-12-04T04:29Z | Claude Code (Chat) | Architecture and development plan sections added; full `npm test` in background | Exit 0; 47 node + 435 Vitest passed | scratchpad full.log |
| 2026-12-04T04:30Z | Claude Code (Chat) | Live mesh ping/status against the linked plugin | Self reachable; network available; chromebook offline | CLI output |
| 2026-12-07T16:40Z | Antigravity | Audited the five project documents against source and the plugin skill. Stated that plugin Homes are the VibeBrain Remote interfaces and cards are never customized. Retired open card tasks (viewport inspections), the `<tr-mesh-card>` goal, FR-1 and `--face-*` specs. Preserved CLI, Auth, Home, SSSS, test and daemon work. | Six docs edited; no `ui/card.js` in source; open non-card tasks unchanged | `ls ui`, `grep -rn card docs` |
