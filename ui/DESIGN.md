# DESIGN.md — Headscale Mesh

```yaml
tokens:
  brand-name: "Headscale"
  wordmark: "HEADSCALE"
  color-primary: "#818cf8"
  color-background: "#0b1020"
  color-accent: "#3b82f6"
  color-ok: "#34d399"
  color-warn: "#fbbf24"
  color-danger: "#f87171"
  badge: "Mesh reachability"
  font-body: "'Space Grotesk', system-ui, sans-serif"
  font-mono: "'JetBrains Mono', ui-monospace, monospace"
  border-radius: "8px"
  density: "compact"
```

## Who this card is for

One operator who runs their own machines (a Mac mini, a laptop, a cloud droplet) and depends on being able to reach each of them. They open the card in the middle of something else: a deploy that cannot connect, a task that never ran on a peer.

## The tasks, in the order the card presents them

| Screen | How often | Why it holds this position |
| --- | --- | --- |
| **Fleet** | Constant | The reason the card is opened: can I reach every machine, and which one is the problem. |
| **Control** | Occasional | Diagnostic: is the control server verified, is this machine enrolled, who leads. |
| **Capability** | Occasional | What each reachable node can run: runtimes and agent harnesses. |

Screen order follows task frequency. Credentials are not a screen here; the key is saved from the drawer panel and the card only reports what the commands return.

## What must be visible without a click

- One verdict sentence, computed from returned values only, with the time of the last attempt.
- Four figures: nodes, online, reachable, nodes with no login recorded. Each is an em dash with the unreadable source named when its command failed.
- Every node, most urgent first, with network state, access state and reach as three separate words.

## Why the layout is this layout

- **Urgency order, not alphabetical.** An unreachable node with a configured login outranks an offline one, which outranks a node missing a login. The label states which condition drove the severity.
- **Reach has three states: reachable, unreachable, unprobed.** A node that `doctor` did not probe is not shown as healthy.
- **Recorded-only nodes** (known to the vault, not to the control server) are listed but never counted as live.
- **Ping is a read** and is offered only for a node that is not this machine, because a machine never connects to itself.
- **The three reads are independent.** A failed `doctor` leaves the registry view intact and names itself in an error band.
- **No metrics deck of invented values.** Every figure traces to `status`, `doctor` or `leader`.

## Failure states

Command unreadable, control server unverified, mesh disconnected and node unprobed each render as a state with a reason, never as a zero.
