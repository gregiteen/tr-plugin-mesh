# The mesh as a platform

Written 2026-10-24 from the source and from live output on the Mac mini. Every row marked **built** was read in source; every row marked **proposal** is a design, not a fact.

## The idea

Configuring the mesh is a small job: enroll a machine, record a login, set a policy. The reason the mesh exists is what it lets everything else do. Once five machines share an address space and each can identify the others, a lot of things stop needing their own server, their own shared token or their own central catalog. This document maps what already rides on the mesh, how it rides, what is missing, and how the pieces should fit.

## The layers, and the edge

```
   the internet
   ─────────────────────────────────────────────────────────────────────────
E  Edge           where private meets public          DNS, public addresses, reverse proxy, tunnels,
                                                       TLS, bot and abuse protection
   ─────────────── the boundary ───────────────────────────────────────────
4  Experience     what a person sees and does          the Mesh card; later Messages and Files     what a person sees and does          the Mesh card; later Messages and Files
3  Services       things built on the primitives       secrets, plugins, updates, scheduled work,
                                                       agents, fleet telemetry and audit, alerts
2  Primitives     what the mesh itself provides        reach and run, presence, dispatch, file push,
                                                       device capabilities, leadership, node records
1  Identity       who is calling, who is inside        control server, mesh address, caller identity,
                                                       policy, grants
```

The rule that makes this one system: **a layer uses only the layer below it, and the edge is the only place traffic crosses the boundary.** A service asks a primitive for reach, never for a raw SSH command. A primitive asks identity who is calling, never for a shared token. Today that rule is followed in some places and not in others (see "How plugins use the mesh").

## The edge — where private meets public

Everything above is private: reachable only by members. A site or a public endpoint is the opposite, and the two meet at the edge. The mesh matters here because it is the private path *behind* the edge: a public hostname can front a service that runs on any machine the edge can reach over the mesh.

### What exists today

| Piece | Where | What it does | Read operation |
| --- | --- | --- | --- |
| DNS and domains | domains plugin | Vercel DNS: records, registration, certificates, mail records. 51 operations. **No Cloudflare DNS.** | `domains records`, `domains list` |
| Reverse proxy and releases | deploy plugin | blue/green slots and a proxy switch on provider hosts, with health probes | `deploy status`, `deploy probe` |
| Tunnel | **core**, not a plugin | the server starts `cloudflared` itself, in quick-tunnel or named-tunnel mode, from wizard settings; its state is a process check | none: only `active` or `inactive` from a health response that needs authentication |
| Public route | mesh plugin | `/api/public/plugins/:id/bundle` serves a plugin the owner chose to share, pinned by content hash | none |
| Bot and abuse protection | security plugin | site audit and site shield, with a Turnstile verification | `security site-audit` |
| Real bindings | core | which addresses a server actually bound, as opposed to which it was expected to bind | not a command |

### How a tunnel works (from Cloudflare's documentation)

A small daemon, `cloudflared`, opens **outbound-only** connections from the machine to Cloudflare. The machine needs no public address and no open inbound port. A tunnel is an object with an identifier; a public hostname is a DNS record pointing at it; routing rules map each hostname to a service the daemon can reach. Rules live either in Cloudflare (remotely managed) or in a file on the machine (locally managed). A quick tunnel gets a random temporary address, and a named tunnel is permanent and needs credentials. The documentation describes routing to local services; that a single connector can front services on other machines over the mesh follows from the design but **has not been verified here**.

### Why it belongs in the picture

1. **Exposure is the reverse of membership.** Trust asks who is inside. Exposure asks what is reachable from outside, under which hostname, through which machine, protected by what. Both are one boundary.
2. **A mesh-only service must never be public.** The signing admin API is meant to listen on the mesh address only. Whether anything is bound publicly is checkable (real bindings, firewall state), and it is the check that matters most.
3. **A tunnel gives a machine a public face without a public address.** The Mac mini and the laptop have none. A tunnel is how either could serve a site, and it widens exposure in a way no network setting shows.
4. **The cloud server is already public.** The client reports its direct address as a public one, so whatever listens there is exposed unless the firewall says otherwise.

### What is missing

- No operation reads a tunnel: its name, its hostnames, the machines behind it, or whether it is connected.
- No Cloudflare integration exists beyond launching the daemon. No DNS, no tunnel management, no access policies.
- No single list of "everything reachable from the internet" exists. It would be built from DNS records, the public addresses of machines, tunnel routes, deploy targets and firewall audits, none of which are joined today.

## Is the control server a brick yet?

**Yes, and proven against a real host.** Extracted 2026-10-24 (P0); provisioned a real server 2026-10-25.

What the brick is:

- `capability/` holds the whole host-free control server: `control-server.mjs` (provision, staged update with trial and rollback, the Headplane console), `headscale-api.mjs` (`createHeadscaleApi({ url, token, fetch })` for users, pre-auth keys and policy, plus `buildMeshSshPolicy`) and `index.mjs` (`createControlServer({ target, exec, ... })`). They import only Node built-ins and each other.
- `plugin.json` declares `capability` with `dependencies: []`, so `plugin vendor` takes the brick audience: six files (the three modules, LICENSE, a reduced `plugin.json` and `package.json`), no UI, no CLI, no `src/`. Total Recall's bundler gained `capability.dependencies` for this, because it used to copy every plugin dependency (here `express`, used only by the host routes) into the brick.
- The host side keeps what is host-specific: `src/core/headscale-client.mjs` resolves the API key from the auth plugin and supplies the throttled transport, then delegates every call to the brick. `src/cli/server.mjs` imports the brick directly.

Evidence:

- The plugin now tests itself: `npm test` runs `node --test` (18 tests, 8 of them for the brick) and then `vitest run` (28 files, 309 tests), with `total-recall-brain`, `vitest` and `supertest` as dev dependencies and `TR_PACKAGE_ROOT` defaulting to the pinned host package.
- A brick test fails if any capability file imports anything but a Node built-in or a sibling, or mentions the host, `TR_*` or `process.env`.
- Vendored with the real CLI into an empty project and run with `env -i PATH=/nonexistent` and no `node_modules`: real HTTP to a loopback server minted a pre-auth key, read an unset policy as unset, surfaced a wrong key as 401, and ran an update check through an injected runner.
- The hosted plugin, running from this source, verified the live control server through the brick client (`control.state: verified`).
- Real host, 2026-10-25: a fresh DigitalOcean Ubuntu 24.04 droplet at `mesh-brick-test.gregiteen.xyz`, provisioned by the vendored brick with only `node` on PATH. Headscale v0.29.6 came up on a Let's Encrypt certificate with the console (loopback only), the first user, an API key and a pre-auth key in about 25 s; `createHeadscaleApi` read the user, minted a key and read the policy, and `update({ checkOnly: true })` reported it current. The droplet and DNS record were destroyed afterwards.
- That run found a bug the fakes could not: the `.deb` starts Headscale at install on the example config (loopback :8080), and `systemctl enable --now` left that process running, so the written config never loaded. Provisioning now restarts the service and allows about a minute for the first certificate.

Still open:

- **Not handled, as far as the source shows:** opening ports on a host firewall, creating the DNS record (it only checks one), and any backup outside the update step.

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
| Path quality | whether a peer is reached directly or through a relay | the client's own status; a peer with a current direct address is direct, an empty one is relayed through a named region | **observed, not exposed by any mesh operation** | none |
| Exit nodes and routes | all of a machine's internet traffic, or a whole subnet, through another machine | a machine advertises, the control server approves, a client chooses | **not built**: enrollment carries existing preferences forward, and nothing lists, advertises, approves or uses them | none |
| Speed | measured capacity, internet and machine to machine | a deliberate test that saturates a link | **not built**: only round-trip time exists (`ping`, and an HTTP health round trip) | none |

### Observed on 2026-10-24, from this machine

- Path: the laptop is **direct** over IPv6 (relay region `den` as fallback); the cloud server is **direct**; the phone is **relayed only** (`den`); the Chromebook is offline. The laptop's 2.4 s round trip is therefore not a relay symptom, and nothing explains it yet.
- Names: the client reports the cloud server as `portfolio-site` and the phone as `localhost`, while the node records call them `cloud` and `iphone`. **Machines must be keyed by mesh address, never by reported name.**
- Exit nodes: none advertised, none in use. The Headscale client in this plugin reaches users, enrollment keys and policy only, and has no node or route endpoints.
- This machine's client is recorded as the `sandboxed` variant. Tailscale's own comparison lists exit-node support as "yes" for both the App Store and standalone macOS builds, and "partial" for the open-source daemon, which can advertise but cannot use one. So capability depends on the variant each machine runs, and the card has to read it, not assume it.
- Services: the cloud server's service answers `/health` with 200 in 2.0 s and the laptop's in 0.6 s. Earlier the same cloud service showed "fetch failed" in `presence`. Intermittent or a different path; not diagnosed.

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
| Deployments | deploy | releases to provider hosts: blue/green slots, health probe, proxy switch, rollback, retirement. Providers are DigitalOcean, Hetzner and generic VPS | built; **on this machine it has 0 registered hosts and an unknown active slot**, so the cloud server is a mesh node here and not a deploy host | `deploy status`, `deploy probe` |
| Service health | per-node brain servers and mesh-only services | an HTTP health request to each node's service port, taken from its node record | the route exists in the server; **no CLI read operation** | none |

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

### P4 — One machine inventory, with deploy as a consumer

The mesh owns **machines and how they connect**. Deploy owns **what runs on a provider host and how it is released**. They must not each keep their own list of "the cloud server". A deploy host is a machine: its record lives with the mesh node, its role and labels (both empty today) say what it is for, and deploy reaches it through the recorded login. The mesh card then shows deployments as a flow, and the deploy card shows machines it can target, and neither owns the other's data.

### P5 — Exit nodes and routes as operations

Proposed operations: list what each machine advertises and what is approved; advertise an exit node or a subnet route; approve or revoke it on the control server; choose or clear an exit node on a client. Per Headscale's documentation the model is a double opt-in: the machine announces `0.0.0.0/0` and `::/0` for an exit node or a subnet range for a router, and the control server must then approve it, either by hand or through `autoApprovers` in the policy, which this plugin already edits. The documentation found describes the command-line and policy flow; no API route for approval was found, so whether it goes through the command line or an API has to be checked against the installed Headscale version. An exit node carries all of a client's traffic, so every exit node widens the trust boundary and belongs on the Trust screen.

### P6 — Speed as a recorded measurement, never a live number

A test saturates a link, so it runs only on demand and says so. macOS ships `networkQuality` (macOS 12 and later, roughly fifteen seconds, upload and download capacity plus a responsiveness figure, with a machine-readable mode). Other systems and machine-to-machine throughput need a tool that has not been chosen or verified here. Each result is an SSSS event with its time, so the card shows "last measured" and never an always-fresh figure. Capacity also informs the file-space size limit (P3), exit-node choice (P5) and deploy transfers.

### P7 — The edge as its own owner, joined to the mesh by a public-exposure inventory

The edge is a separate concern from the mesh and should be a separate owner: DNS providers (Vercel today, Cloudflare to add), tunnels, public addresses, certificates. It may be an extension of the domains plugin with a provider abstraction, or a new plugin; that is a decision (below). Either way it consumes the machine inventory (P4) and publishes **one inventory of public exposure**: for each hostname, the record, the origin machine, the path (public address, proxy or tunnel), the protection and the last health probe. The mesh card reads that inventory and never duplicates it. Tunnel management moves out of server startup into operations with a read side.

### P0 — Extract the control server as a brick

**Done 2026-10-24; real-host run done 2026-10-25** (see "Is the control server a brick yet?"). Before the card, because a new developer project depends on it: declare `capability` in the manifest, move provisioning, update and console behind an injected `exec`, give the Headscale client an injected transport and credential source, run the provisioning specs from the plugin's own test script, and prove the vendored copy works with Total Recall absent. Then run it once against a real host and record the result.

### P8 — The card

The card shows the platform, not only the network: **Machines** (reach, path and presence), **Flows** (what is moving and whether it is healthy, per flow and per machine, including deployments and service health), **Placement** (what can run where), **Boundary** (members, policy, grants, exit nodes and routes on the inside; public exposure on the outside), **Join**. **Messages** and **Files** are added when P2 and P3 exist, and not before, because the card never shows a feature that has no operation behind it.

## Operations the card depends on, and which do not exist

The card draws only what has an operation behind it. Each missing operation belongs in the owning CLI, as a read first.

| Needed by | Operation | Exists |
| --- | --- | --- |
| Machines | path per peer: direct or relayed, and the relay region | no |
| Flows, Machines | service health per node | no (route only) |
| Flows | deployments | yes, `deploy status` |
| Flows | transfer log | no |
| Boundary | exit nodes and routes: list, advertise, approve, use, clear | no |
| Boundary | tunnels: name, hostnames, machines behind them, connected or not | no (process check only) |
| Boundary | public exposure inventory: hostname, origin, path, protection, probe | no |
| Boundary | what is actually bound to a public address on each machine | partly: security audit, per machine |
| Boundary | retire a recorded machine | no |
| Placement, Machines | speed: run, and last result | no |
| Messages, Files | everything in P2 and P3 | no |

## Open decisions for the operator

1. Do messages serve people first, agents first, or both from the start?
2. Do messages and file spaces belong in the mesh plugin, or in their own plugins that consume the mesh surface (P1)?
3. Does a device that cannot run Total Recall, such as the phone, take part? If so, through what?
4. How long do messages and shared-file records live?
5. Should the card be allowed to run commands and send files on the operator's behalf, or only observe and administer?
6. Should any machine be an exit node, and if so which one? An exit node sees all the traffic of every client that uses it.
7. Cloud deployment: does the cloud server become a registered deploy host, so that one inventory serves both?
8. Where does the edge live: an extension of the domains plugin with a Cloudflare provider, or a new plugin? Is Cloudflare the intended long-term provider, or does it sit beside Vercel DNS?
9. Which machines may serve publicly, and through what: a public address, the proxy, or a tunnel? Is any machine behind a home connection meant to serve a site?

## Implementation update — 2026-10-25

P1's descriptive contract is now present as `plugin.json.mesh`: provided primitives, consumed integration owners/evidence, served peer endpoints and placement description. The five card views consume this declaration through the read-only `mesh view <screen>` contract. Independent source envelopes preserve failed reads, partial peer states and observation timestamps. This does not implement P1's proposed per-primitive grant enforcement; no such authorization is inferred from manifest metadata.

The existing file-push operation is declared, but there is still no transfer-history read. Routes, tunnels, exposure inventory, speed, messages and shared file spaces remain unsupported, and their absence is not inferred from missing telemetry. Current execution probes measure available commands and name the tested set; they do not alter access records. Auth-store selection belongs to the auth owner, and every credential read retains native audit events.

> Update 2026-12-07: references above to "the card" mean the native Mesh Home (`ui/home.js` with the SSSS blocks in `ui/chunks/`). Plugin Homes are the VibeBrain Remote interfaces and cards are never customized.
