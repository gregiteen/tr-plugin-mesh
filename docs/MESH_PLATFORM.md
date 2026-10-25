# The mesh as a platform

Written 2026-10-24 from the source and from live output on the Mac mini. Every row marked **built** was read in source; every row marked **proposal** is a design, not a fact.

## The idea

Configuring the mesh is a small job: enroll a machine, record a login, set a policy. The reason the mesh exists is what it lets everything else do. Once five machines share an address space and each can identify the others, a lot of things stop needing their own server, their own shared token or their own central catalog. This document maps what already rides on the mesh, how it rides, what is missing, and how the pieces should fit.

## Four layers

```
4  Experience     what a person sees and does          the Mesh card; later Messages and Files
3  Services       things built on the primitives       secrets, plugins, updates, scheduled work,
                                                       agents, fleet telemetry and audit, alerts
2  Primitives     what the mesh itself provides        reach and run, presence, dispatch, file push,
                                                       device capabilities, leadership, node records
1  Identity       who is calling, who is inside        control server, mesh address, caller identity,
                                                       policy, grants
```

The rule that makes this one system: **a layer uses only the layer below it.** A service asks a primitive for reach, never for a raw SSH command. A primitive asks identity who is calling, never for a shared token. Today that rule is followed in some places and not in others (see "How plugins use the mesh").

## Layer 1 — Identity

The control server (Headscale) gives each machine a mesh address and lets any machine ask "who is that?" about a connection. That one capability replaces shared bearer tokens: the secrets service, the plugin catalog and presence all authenticate the caller by mesh identity.

- **Membership is the trust boundary.** Every member inherits whatever the policy grants. The policy in force today lets any member reach any port on any member and SSH as root. The phone and the Chromebook are inside the same boundary as the cloud server.
- **Grants** say which machines may read which secret keys. The list is empty today. A missing policy grants nothing.

## Layer 2 — Primitives

| Primitive | What moves | How | Status | Read operation |
| --- | --- | --- | --- | --- |
| Reach and run | a command and its output | SSH over the mesh address, using a login recorded on the node's own record | built | `doctor`, `access verify`, `ping` |
| Node records | what a machine is: logins, hardware, role, labels | one SSSS document per machine, resolved the same way by every machine and agent | built | `nodes`, `status` |
| Presence | which machine the person is on, and idle seconds | each node serves its own record; peers pull it, checking identity and 60 s freshness | built | `presence` |
| Dispatch | a command, sent to the active device | presence picks the target, then reach and run | built; notification delivery is refused and routed to alerts | none |
| File push | bytes, 256 KiB at most | stdin through SSH, written atomically, SHA-256 checked at both ends | built, push only | none: no transfer log |
| Device capabilities | screen, microphone, camera, speaker, headless | recorded on the node record, with sources | built | `status` |
| Leadership | which machine runs singleton work and releases secrets | pinned strategy | built | `leader` |

## Layer 3 — Services built on the primitives

| Service | Owner | What moves | Status | Read operation |
| --- | --- | --- | --- | --- |
| Secrets | auth, using mesh identity | single keys, released by the leader to machines holding a grant, cached encrypted on the grantee, revoked on next contact with the leader | built | `grants list` |
| Plugin distribution | core, using presence-style pull | plugin bundles up to 5 MB from peer to peer. No central catalog; each node serves what its owner chose to share | built | `plugin peers` |
| Fleet updates | core | package versions and a verified report per node | built and **failing**: the last run failed on 134 of 230 consumers, error "Required auth plugin is missing or invalid" | `update --status` |
| Scheduled work | core | which node runs which plugin task: per node, or one selected node | built | `user-automations list` |
| Agents | core, cli-agents | harness processes placed on a chosen node, and which harnesses each node has | built | `agent list`, `doctor` |
| Fleet telemetry and audit | system-monitor, security, code-quality | metrics and findings gathered from each reachable node | built | their own CLIs |
| Private services | signing, brain servers, pairing | services that listen on the mesh address only | built | `pairing` |
| Alerts | operator-alerts | node offline, leader change, secret sync failed | built | `alerts log` |

## What is not built

These are the capabilities that only exist because of the mesh, and none of them exists yet:

- **Messages** between machines, people and agents.
- **Boards**: mesh-wide shared message streams.
- **File spaces**: browse, list, pull and share files between machines. Today there is only push of 256 KiB or less, and no record that a transfer happened.
- **Handoff to the person**: a notice delivered to the device they are on right now. Presence knows where they are, and nothing uses it for this.

## How plugins use the mesh today

Three habits, with no contract between them:

1. Shell out to `total-recall mesh access <node>` (code-quality snapshot).
2. Import the core mesh module directly (skill-manager, scheduled-task placement, brain updates).
3. Call `mesh exec` (cli-agents, system-monitor).

Consequence: nothing can truthfully list which plugins use which primitive without searching their source. A card that wants to show "what is riding on the mesh" has to guess.

## Proposals

None of this is built. Each respects the standing principles: events are owned by the agent that creates them, brains stay separate, nothing needs a central server, and the mesh identifies the caller.

### P1 — A mesh surface in the plugin manifest

A plugin declares what it provides to the mesh and what it needs from it: primitives used, endpoints served, task placement. The host reads the declarations, so the card can list consumers from facts, and a plugin that needs a primitive it was not granted fails closed.

### P2 — Messages and boards as owned event logs

- A message is an SSSS event written on the **sender's** node, addressed to a machine, a person, an agent or a board.
- Delivery is **pull**: each node serves its own log over the mesh; peers fetch entries after a cursor. A machine that was asleep catches up from its peers' logs when it wakes. This is how presence and the plugin catalog already work.
- A board is a topic. Its view is the merge of every sender's entries, ordered by a per-sender sequence number and then time, so clock skew cannot reorder one sender's messages.
- Who may read or post to a board is a grant, the same shape as a secret grant.
- A message can wake an agent: every event is a trigger.
- Reaching the person goes through presence (the active device) and falls back to the alert channels.

### P3 — File spaces as shared manifests with content-addressed pulls

- A node publishes an explicit list of paths its owner chose to share, with size and SHA-256 for each, as the plugin catalog does.
- A peer pulls by hash, over the mesh, with no size ceiling of 256 KiB. Resume is possible because the hash is the identity.
- Every transfer is an SSSS event with who, what, hash and outcome. That is the transfer log the card needs and today lacks.
- `file put` stays for pushing a small file to a machine that cannot pull.

### P4 — The card

The card shows the platform, not only the network: **Machines** (reach and presence), **Flows** (what is moving and whether it is healthy, per flow and per machine), **Placement** (what can run where), **Trust**, **Join**. **Messages** and **Files** are added when P2 and P3 exist, and not before, because the card never shows a feature that has no operation behind it.

## Open decisions for the operator

1. Do messages serve people first, agents first, or both from the start?
2. Do messages and file spaces belong in the mesh plugin, or in their own plugins that consume the mesh surface (P1)?
3. Does a device that cannot run Total Recall, such as the phone, take part? If so, through what?
4. How long do messages and shared-file records live?
5. Should the card be allowed to run commands and send files on the operator's behalf, or only observe and administer?
