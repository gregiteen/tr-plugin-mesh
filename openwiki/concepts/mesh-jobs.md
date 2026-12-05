---
type: concept
title: Mesh Jobs
description: Detached remote commands started with `mesh exec --detach` and read with `mesh job`, plus the self-backgrounding refusal in `exec`.
tags: [mesh, exec, jobs, ssh]
sources:
  - id: src-mesh
    resource: repo://src/core/mesh.mjs
  - id: src-cli
    resource: repo://src/cli/mesh.mjs
---

# Mesh Jobs

Source: [src/core/mesh.mjs](../../src/core/mesh.mjs) (`startMeshJob`, `readMeshJob`, `backgroundsItself`, `execMeshCommand`), [src/cli/mesh.mjs](../../src/cli/mesh.mjs), [mesh-jobs.spec.mjs](../../src/core/mesh-jobs.spec.mjs), [skills/mesh/SKILL.md](../../skills/mesh/SKILL.md).

## Commands

```bash
total-recall mesh exec <node> --detach <cmd…>      # prints the job id
total-recall mesh job <node> <id> [--wait <s>] [--tail <n>] [--remove] [--json]
```

- `--wait` accepts 1–570 s (`MAX_JOB_WAIT_SECONDS`); `--tail` 1–2000 lines (default 50).
- Exit status of `job`: the job's own exit code when done; `75` (EX_TEMPFAIL) while running.
- `--timeout` with `--detach` is refused.

## How a job runs

`startMeshJob` generates an id `<YYYYMMDDHHMMSS>-<8 hex>`, writes the command base64-encoded to `$HOME/.local/state/total-recall/mesh-jobs/<id>.sh`, and runs it detached (`setsid`, falling back to `nohup`) with output in `<id>.log` and the exit code in `<id>.exit`. `readMeshJob` probes those files over `execMeshCommand` (30 s timeout, polling every 5 s while waiting) and reports `state` `running` or `done`, `exit_code`, `log_tail` and `removed`. `--remove` deletes the three files of a finished job. A missing job raises `No job "<id>" on "<node>".`

## `exec` refuses self-backgrounding commands

`backgroundsItself(command)` detects `nohup`, `setsid`, `disown`, a background `&` (not `&&` or redirections like `2>&1`), `screen -d…` and `tmux new… -d` outside quotes. `execMeshCommand` throws unless called by the job launcher (a module-private `LAUNCH` symbol), pointing to `exec --detach` and `job`.

## `exec` argument handling

- `--timeout <s>` (1–590, default 60 s) is read only when leading the command; later flags go to the remote command.
- One argument is a shell line run as written; several are quoted word by word (`remoteCommandLine`), except shell operators given as their own word (`&&`, `||`, `|`, `;`, `&`, redirections).
- A standalone `--json` is `exec`'s own flag.

See [SSH Command Workflows](../workflows/ssh-commands.md).
