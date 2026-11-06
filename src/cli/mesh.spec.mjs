import { describe, it, expect, vi, beforeEach } from 'vitest';
import meshCli from './mesh.mjs';
import * as headscaleClient from '../core/headscale-client.mjs';
import * as meshCore from '../core/mesh.mjs';
import * as meshAccess from '../core/mesh-access.mjs';

describe('cli: mesh', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.exitCode = 0;
  });

  it('prints help when called with no arguments or --help', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await meshCli(['--help']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('total-recall mesh — control-server (headscale) administration');
  });

  it('handles status command', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(headscaleClient, 'describeHeadscaleAvailability').mockResolvedValue({
      configured: true,
      reachable: true,
    });

    await meshCli(['status']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('"configured": true');
  });

  it('handles nodes command with no nodes found', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(headscaleClient, 'headscaleFetch').mockResolvedValue({
      nodes: [],
    });
    vi.spyOn(meshCore, 'listEnrichedMeshNodes').mockReturnValue([]);

    await meshCli(['nodes']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('No nodes found.');
  });
  it('doctor emits one strict JSON payload and never writes login metadata', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(meshCore, 'listEnrichedMeshNodes').mockReturnValue([{ hostname: 'peer', ip: '100.64.0.99', online: true }]);
    vi.spyOn(meshAccess, 'resolveNodeAccess').mockReturnValue({ complete: true, target: 'fixture@100.64.0.99' });
    vi.spyOn(meshCore, 'execMeshCommand').mockResolvedValue({ success: true, stdout: 'node=/bin/node git=/bin/git', stderr: '' });
    const write = vi.spyOn(meshCore, 'setMeshNodeAccess');
    await meshCli(['doctor', '--json']);
    const result = JSON.parse(log.mock.calls.map(call => call.join(' ')).join('\n'));
    expect(result[0].runtimes).toEqual(['node', 'git']);
    expect(result[0].tested_runtimes).toContain('docker');
    expect(write).not.toHaveBeenCalled();
  });

  it('handles policy get command when no policy is set', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(headscaleClient, 'getHeadscalePolicy').mockResolvedValue({
      configured: false,
      policy: '',
    });

    await meshCli(['policy', 'get']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('No policy is set on the control server.');
  });

  it('handles leader command', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const leaderMod = await import('../core/leader-election.mjs');
    vi.spyOn(leaderMod, 'getLeaderInfo').mockResolvedValue({
      hostname: 'cloud.mesh',
      ip: '100.64.0.1',
      strategy: 'lowest-mesh-ip',
    });
    vi.spyOn(leaderMod, 'isLeader').mockResolvedValue(false);

    await meshCli(['leader']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('Current Cluster Leader: cloud.mesh');
  });

  it('keeps leader status read-only and requires the declared write operation for a pin', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const leader = await import('../core/leader-election.mjs');
    const write = vi.spyOn(leader, 'setLeaderPin').mockReturnValue({ leaderIp: '100.64.0.99', leaderPort: 3300 });
    const owner = (await import('../../cli.mjs')).run;
    await owner(['node', 'total-recall', 'mesh', 'leader', 'pin', '100.64.0.99', '--json']);
    expect(process.exitCode).toBe(1);
    expect(JSON.parse(log.mock.calls.at(-1)[0])).toMatchObject({ ok: false });
    expect(write).not.toHaveBeenCalled();

    process.exitCode = 0;
    await owner(['node', 'total-recall', 'mesh', 'leader-pin', '100.64.0.99', '--port', '3300', '--json']);
    expect(process.exitCode).toBe(0);
    expect(write).toHaveBeenCalledWith({ ip: '100.64.0.99', port: '3300' });
    expect(JSON.parse(log.mock.calls.at(-1)[0])).toEqual({ ok: true, leaderIp: '100.64.0.99', leaderPort: 3300 });
  });

  it('refuses to mint an enrollment credential for machine JSON output', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const mint = vi.spyOn(headscaleClient, 'createHeadscalePreAuthKey');
    const owner = (await import('../../cli.mjs')).run;
    await owner(['node', 'total-recall', 'mesh', 'preauthkey', '--json']);
    expect(process.exitCode).toBe(1);
    expect(JSON.parse(log.mock.calls.at(-1)[0])).toMatchObject({ ok: false });
    expect(mint).not.toHaveBeenCalled();
  });

  it('handles ping command for a single node', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(meshCore, 'resolveMeshNode').mockResolvedValue({
      hostname: 'test-node',
      ip: '100.64.0.99',
      online: true,
      self: false,
    });
    vi.spyOn(meshCore, 'isSelfNode').mockReturnValue(false);
    const throttled = await import('../core/throttled-fetch.mjs');
    vi.spyOn(throttled, 'throttledFetch').mockResolvedValue({
      ok: true,
      status: 200,
    });

    await meshCli(['ping', 'test-node']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('test-node (100.64.0.99)');
  });

  it('handles enroll --status command', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const enrollMod = await import('../core/mesh-enroll.mjs');
    vi.spyOn(enrollMod, 'getEnrollmentStatus').mockResolvedValue({
      state: 'enrolled',
      enrolled: true,
    });

    await meshCli(['enroll', '--status']);
    expect(logSpy).toHaveBeenCalled();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('"state": "enrolled"');
  });
});

