---
type: guide
title: SSH Command Workflows
description: Real `total-recall mesh` commands for opening sessions, running remote commands, detached jobs and file transfer.
tags: [ssh, workflows, commands, exec, jobs]
sources:
  - id: cli
    resource: repo://src/cli/mesh.mjs
  - id: cli-entry
    resource: repo://cli.mjs
  - id: files
    resource: repo://src/core/mesh-files.mjs
---

# SSH Command Workflows

The earlier version of this page showed `mesh ssh-exec` and `mesh ssh-file-transfer`; neither command exists. The commands are below ([src/cli/mesh.mjs](../../src/cli/mesh.mjs) help text, [cli.mjs](../../cli.mjs)).

## Interactive session

```bash
total-recall mesh ssh <node> [cmd…]
```

Uses the node's recorded access. From a terminal (stdin and stdout are TTYs) it is attached directly with `terminal: true`, so a command given gets a remote terminal; piped, it runs under the runner timeout. Use `exec` for scripted work.

## Run a command to completion

```bash
total-recall mesh exec <node> [--timeout <s>] <cmd…> [--json]
```

Default 60 s; `--timeout` takes whole seconds 1–590 and must precede the command. One argument runs as a shell line (`exec box 'make && make test'`); several run as exact words (`exec box sh -lc 'a; b'`). A command that backgrounds itself is refused.

## Long work: jobs

```bash
total-recall mesh exec <node> --detach <cmd…>
total-recall mesh job <node> <id> --wait 300 [--tail 50] [--remove] [--json]
```

See [Mesh Jobs](../concepts/mesh-jobs.md). `job` exits `75` while running.

## Transfer a file

```bash
total-recall mesh file put <node> <source> <destination> [--mode 600]
```

[putMeshFile](../../src/core/mesh-files.mjs) reads the source (at most 256 KiB, else it throws `Mesh file exceeds 256 KiB transfer budget`), sends it base64 with its SHA-256 through `execMeshCommand` (20 s timeout), writes `<destination>.tr-transfer-<pid>` then renames, and re-hashes the destination. The mode is octal, default `600`.

## Access and verification

- `total-recall mesh access <node>` shows resolved access; `access <node> --user <u> [--port] [--host] [--identity]` records it; `access discover [node]`, `access sync`, `access import [--apply]`, `access verify [--all-pairs] [--json]`.
- `total-recall mesh ping [node]`, `nodes`, `doctor` probe reachability (`doctor` probes peers concurrently now, so slow peers no longer add up past the 600 s runner limit).

## Troubleshooting

- A node shown offline in a fresh process was a defect fixed by [Mesh Status Reads](../architecture/mesh-status-reads.md).
- `--timeout` outside 1–590 fails with ``\`--timeout\` takes whole seconds from 1 to 590``.

See also [SSH Integration](../concepts/ssh-integration.md).
