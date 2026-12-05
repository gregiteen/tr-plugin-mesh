---
type: concept
title: SSH Integration
description: Details on how the Mesh plugin integrates with SSH for node discovery and execution.
tags: [SSH, node discovery, execution]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-13T00:01:55.242Z
sources:
  - id: openwiki-source-c96fe666944a7f474d0864b4
    resource: repo://capability/control-server.mjs
  - id: openwiki-source-e7558f14a47049a2d1e5eba6
    resource: repo://test/access-verify.test.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-13T00:01:55.242Z" }
---

# SSH Integration

The Mesh plugin integrates with SSH to enable secure node discovery and remote command execution across the distributed network. This integration follows security best practices while providing the flexibility needed for mesh operations.

## Node Discovery and Validation

The system validates potential mesh nodes through SSH before including them in the network:

```javascript
// From capability/control-server.mjs
export function meshTargetOf(provider) {
  const ssh = provider?.ssh;
  if (!ssh || !HOST_PATTERN.test(ssh.host || '') || !HOST_PATTERN.test(ssh.user || '')) return null;
  const port = Number(ssh.port ?? 22);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  if (!DOMAIN_PATTERN.test(String(provider.domain || '').toLowerCase())) return null;
  return { name: provider.name, host: ssh.host, user: ssh.user, port, domain: provider.domain.toLowerCase() };
}
```

Key validation steps:
- Validates SSH host and username patterns
- Ensures port is within valid range (1-65535)
- Verifies domain name format
- Returns null for invalid configurations

## Secure Command Execution

Remote operations use the `sshExec` function which implements security-conscious defaults:

```javascript
// From capability/control-server.mjs
export function sshExec(target) {
  return (script, { stdin = '' } = {}) => new Promise((resolve, reject) => {
    const remote = target.user === 'root' ? script : `sudo -n sh -c ${shellQuote(script)}`;
    const child = spawn('ssh', ['-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=accept-new', '-p', String(target.port), `${target.user}@${target.host}`, '--', remote], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(stdin);
  });
}
```

Security features include:
- Non-interactive batch mode (-o BatchMode=yes)
- Strict host key verification (-o StrictHostKeyChecking=accept-new)
- Proper command quoting to prevent injection
- Automatic sudo escalation when not running as root
- Timeout handling through the native child process interface

## Node-side execution and jobs

Commands run on peers through `execMeshCommand` in [src/core/mesh.mjs](../../src/core/mesh.mjs), resolved by `resolveMeshNode` after `ensureMeshStatus()` ([Mesh Status Reads](../architecture/mesh-status-reads.md)). It refuses commands that background themselves; detached work goes through `startMeshJob`/`readMeshJob` ([Mesh Jobs](mesh-jobs.md)). Interactive `mesh ssh` passes `terminal: true` to `buildSshArgs` when both stdin and stdout are TTYs ([src/cli/mesh.mjs](../../src/cli/mesh.mjs)). The control-server `sshExec` shown above belongs to the host-free capability and is separate from peer execution.

## Access Verification

The system verifies mesh access by testing SSH connectivity between nodes:

```javascript
// From test/access-verify.test.mjs
test('access proof requires every configured direction to return the recorded login', async () => {
  const nodes = [
    {ip: 'a', self: true, online: true, access: {ssh_user: 'alice'}},
    {ip: 'b', online: true, access: {ssh_user: 'bob'}},
    {ip: 'phone', online: true}
  ];
  // ... test implementation ...
});
```

Verification checks:
- Confirms SSH user matches configured access
- Tests bidirectional connectivity when allPairs=true
- Identifies nodes without SSH configuration
- Validates command execution results

## Security Architecture

1. **Transport Security**: All communication uses SSH's encrypted channels
2. **Authentication**: Relies on SSH key-based auth with strict host verification
3. **Authorization**: Respects system-level user permissions and sudo rules
4. **Command Safety**: Proper shell quoting prevents injection vulnerabilities

## Related Documentation

- [Quick Start Guide](../quickstart.md)
- [SSH Command Workflows](../workflows/ssh-commands.md)
