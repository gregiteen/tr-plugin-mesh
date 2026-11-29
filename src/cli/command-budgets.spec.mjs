import fs from 'node:fs';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import meshCli from './mesh.mjs';
import * as meshCore from '../core/mesh.mjs';
import * as meshAccess from '../core/mesh-access.mjs';

// The host runner stops a plugin command at its declared `timeout_ms` and
// otherwise at 30 s. A declaration shorter than the command's own bounded work
// kills it before its own timer can report anything.
const manifest = JSON.parse(fs.readFileSync(new URL('../../plugin.json', import.meta.url), 'utf8'));
const declared = (name) => manifest.cli.subcommands.find((command) => command.name === name)?.timeout_ms;

describe('runner budgets', () => {
  it.each([
    // [subcommand, its own bound in ms]
    ['exec', 590_000], // --timeout maximum
    ['job', 570_000], // --wait maximum
    ['doctor', 15_000], // one concurrent probe round
    ['ping', 6_000 * 10], // 4 s fetch + 2 s ICMP per peer, ten peers
    ['file', 20_000 + 10_000], // transfer + registry lookup
    ['dispatch', 10_000 + 60_000], // presence read + exec default
  ])('%s declares more than its own bound', (name, bound) => {
    expect(declared(name)).toBeGreaterThan(bound);
    expect(declared(name)).toBeLessThanOrEqual(600_000);
  });
});

describe('doctor', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.exitCode = 0;
  });

  it('probes peers at the same time, so its run time is one probe, not the sum', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const peers = ['alpha', 'bravo', 'charlie'].map((name, i) => ({ hostname: name, ip: `100.64.0.${10 + i}`, online: true }));
    vi.spyOn(meshCore, 'listEnrichedMeshNodes').mockReturnValue(peers);
    vi.spyOn(meshAccess, 'resolveNodeAccess').mockReturnValue({ complete: true, target: 'fixture@peer' });
    let inFlight = 0;
    let most = 0;
    vi.spyOn(meshCore, 'execMeshCommand').mockImplementation(async () => {
      inFlight += 1;
      most = Math.max(most, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 20));
      inFlight -= 1;
      return { success: true, stdout: 'git=/usr/bin/git', stderr: '' };
    });

    await meshCli(['doctor', '--json']);

    expect(most).toBe(peers.length);
    const rows = JSON.parse(log.mock.calls.map((call) => call.join(' ')).join('\n'));
    // Results keep the node order, whatever order the probes finish in.
    expect(rows.map((row) => row.hostname)).toEqual(['alpha', 'bravo', 'charlie']);
    expect(rows.every((row) => row.reachable && row.runtimes.includes('git'))).toBe(true);
  });
});
