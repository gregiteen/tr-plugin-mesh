import { EventEmitter } from 'node:events';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { execFile, spawn, spawnSync } from 'node:child_process';
import meshCli from './mesh.mjs';
import { headscaleFetch } from '../core/headscale-client.mjs';
import { throttledFetch } from '../core/throttled-fetch.mjs';
import { clearMeshStatusCache } from '../core/mesh.mjs';

// Every command that takes a node must accept every name and id `mesh nodes`
// prints. These drive the real resolver end to end; only the edges are faked:
// the Tailscale daemon, the vault, the control server and ssh itself.

vi.mock('node:child_process', () => {
  const mocked = { execFile: vi.fn(), spawn: vi.fn(), spawnSync: vi.fn() };
  return { ...mocked, default: mocked };
});
vi.mock('../core/vfs-documents.mjs', () => ({
  defaultVaultRoot: () => '/nonexistent/vault',
  listVfsDocuments: () => [],
  listVfsDocumentsUnder: vi.fn(),
  findVfsDocument: () => null,
  findVfsDocumentByType: () => null,
  findVfsDocumentByPath: () => null,
}));
vi.mock('../core/headscale-client.mjs', async (importOriginal) => ({
  ...(await importOriginal()),
  headscaleFetch: vi.fn(),
}));
vi.mock('../core/throttled-fetch.mjs', () => ({ throttledFetch: vi.fn() }));

const { listVfsDocumentsUnder } = await import('../core/vfs-documents.mjs');

// The droplet reports itself as `portfolio-site` but answers DNS as `cloud`;
// the build box's daemon reports no hostname, so only the registry knows the
// name `build-box`; `vault-box` exists only on the control server.
const STATUS = {
  BackendState: 'Running',
  Self: { HostName: 'macmini', DNSName: 'macmini.mesh.example.test.', TailscaleIPs: ['100.64.0.2'], Online: true, OS: 'macOS' },
  Peer: {
    cloud: { HostName: 'portfolio-site', DNSName: 'cloud.mesh.example.test.', TailscaleIPs: ['100.64.0.1', 'fd7a:115c:a1e0::1'], Online: true, OS: 'linux' },
    build: { HostName: '', DNSName: 'build.mesh.example.test.', TailscaleIPs: ['100.64.0.3'], Online: true, OS: 'linux' },
    phone: { HostName: 'localhost', DNSName: 'iphone.mesh.example.test.', TailscaleIPs: ['100.64.0.7'], Online: true, OS: 'iOS' },
    tablet: { HostName: 'localhost', DNSName: 'ipad.mesh.example.test.', TailscaleIPs: ['100.64.0.8'], Online: true, OS: 'iOS' },
  },
};
const ENTITIES = [
  { type: 'mesh_node', hostname: 'cloud.mesh.example.test', ip: '100.64.0.1', access: { ssh_user: 'root' }, vfs_path: 'system/mesh-nodes/cloud.md' },
  { type: 'mesh_node', hostname: 'build.mesh.example.test', ip: '100.64.0.3', access: { ssh_user: 'builder' }, vfs_path: 'system/mesh-nodes/build.md' },
];
const REGISTRY = {
  nodes: [
    { id: '1', name: 'portfolio-site', givenName: 'cloud', ipAddresses: ['100.64.0.1', 'fd7a:115c:a1e0::1'] },
    { id: '2', name: 'macmini', givenName: 'macmini', ipAddresses: ['100.64.0.2'] },
    { id: '3', name: 'build-box', givenName: 'build', ipAddresses: ['100.64.0.3'] },
    { id: '9', name: 'vault-box', givenName: 'vault-box', ipAddresses: ['100.64.0.9'], online: true },
  ],
};

// [what is being typed, target, ssh login it must reach, registry consulted?]
const LISTED = [
  ['the machine-reported hostname', 'portfolio-site', 'root@100.64.0.1', false],
  ['a registry-only name', 'build-box', 'builder@100.64.0.3', true],
  ['the registry node id', '1', 'root@100.64.0.1', true],
];

function fakeSsh(stdout) {
  const proc = new EventEmitter();
  proc.stdout = new EventEmitter();
  proc.stderr = new EventEmitter();
  proc.stdin = { on: vi.fn(), end: vi.fn() };
  proc.kill = vi.fn();
  setImmediate(() => {
    proc.stdout.emit('data', Buffer.from(stdout));
    proc.emit('close', 0);
  });
  return proc;
}

const output = (spy) => spy.mock.calls.map((c) => c.join(' ')).join('\n');
const sshTarget = (args) => args.find((a) => /@/.test(a));

describe('cli: every listed node reference resolves', () => {
  let log;
  let error;

  beforeEach(() => {
    vi.clearAllMocks();
    clearMeshStatusCache();
    process.exitCode = 0;
    log = vi.spyOn(console, 'log').mockImplementation(() => {});
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(listVfsDocumentsUnder).mockReturnValue(ENTITIES);
    vi.mocked(headscaleFetch).mockResolvedValue(REGISTRY);
    vi.mocked(spawnSync).mockImplementation((cmd, args) => {
      if (args?.[0] === 'status') return { status: 0, stdout: JSON.stringify(STATUS), stderr: '' };
      return { status: 0, stdout: '', stderr: '' };
    });
    vi.mocked(execFile).mockImplementation((_bin, args, _opts, cb) => {
      cb(null, args?.[0] === 'status' ? JSON.stringify(STATUS) : '', '');
    });
    vi.mocked(spawn).mockImplementation(() => fakeSsh('mail\n'));
    vi.mocked(throttledFetch).mockResolvedValue({ ok: true, status: 200 });
  });

  describe('exec', () => {
    it('keeps each word of a multi-word command whole on the node', async () => {
      await meshCli(['exec', 'portfolio-site', 'sh', '-lc', 'npm i -g x; echo "it\'s done" > /tmp/log']);
      expect(spawn.mock.calls[0][1].at(-1)).toMatch(/ sh -lc 'npm i -g x; echo "it'\\''s done" > \/tmp\/log'$/);
    });

    it('keeps a shell operator given as its own word an operator', async () => {
      await meshCli(['exec', 'portfolio-site', 'cd', '/srv/app', '&&', 'make', '2>&1', '|', 'tail', '-n', '5']);
      expect(spawn.mock.calls[0][1].at(-1)).toMatch(/ cd \/srv\/app && make 2>&1 \| tail -n 5$/);
    });

    it('sends a single argument as the shell command line it is', async () => {
      await meshCli(['exec', 'portfolio-site', 'make && make test', '--json']);
      expect(spawn.mock.calls[0][1].at(-1)).toMatch(/ make && make test$/);
    });

    it.each(LISTED)('runs on the node named by %s', async (_label, target, login, asksRegistry) => {
      await meshCli(['exec', target, 'hostname']);
      expect(error).not.toHaveBeenCalled();
      expect(spawn).toHaveBeenCalledTimes(1);
      expect(spawn.mock.calls[0][0]).toBe('ssh');
      expect(sshTarget(spawn.mock.calls[0][1])).toBe(login);
      expect(output(log)).toContain('mail');
      expect(process.exitCode).toBe(0);
      expect(headscaleFetch).toHaveBeenCalledTimes(asksRegistry ? 1 : 0);
    });

    it('still refuses this machine when it is named by its node id', async () => {
      await meshCli(['exec', '2', 'hostname']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('is this machine');
      expect(process.exitCode).toBe(1);
    });

    it('refuses a hostname two machines share', async () => {
      await meshCli(['exec', 'localhost', 'hostname']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('matches more than one mesh node');
      expect(process.exitCode).toBe(1);
    });

    it('says why an unknown name could not be checked against the control server', async () => {
      vi.mocked(headscaleFetch).mockRejectedValue(new Error('control server unreachable'));
      await meshCli(['exec', 'nowhere', 'hostname']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('No mesh node matches "nowhere". The control server could not be asked: control server unreachable');
      expect(process.exitCode).toBe(1);
    });

    it('reports a registry-only node with no recorded login instead of guessing one', async () => {
      await meshCli(['exec', 'vault-box', 'hostname']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('No login account recorded for vault-box');
    });
  });

  // The host runner used to stop `exec` at 30 s, half the command's own budget,
  // and no flag could ask for more. These run ssh that never exits.
  describe('exec budget', () => {
    const hangingSsh = () => {
      const proc = new EventEmitter();
      proc.stdout = new EventEmitter();
      proc.stderr = new EventEmitter();
      proc.stdin = { on: vi.fn(), end: vi.fn() };
      proc.kill = vi.fn();
      return proc;
    };
    const remoteCommand = () => spawn.mock.calls[0][1].at(-1);
    const sshProc = () => spawn.mock.results[0].value;

    it('gives the command the budget --timeout names', async () => {
      vi.useFakeTimers();
      try {
        vi.mocked(spawn).mockImplementation(hangingSsh);
        const run = meshCli(['exec', 'portfolio-site', '--timeout', '120', 'make', 'release']);
        await vi.advanceTimersByTimeAsync(61_000);
        expect(remoteCommand()).toMatch(/ make release$/);
        expect(sshProc().kill).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(60_000);
        await run;
        expect(sshProc().kill).toHaveBeenCalledWith('SIGTERM');
        expect(output(error)).toContain('timed out after 120000ms');
      } finally {
        vi.useRealTimers();
      }
    });

    it('keeps 60 s as the default budget', async () => {
      vi.useFakeTimers();
      try {
        vi.mocked(spawn).mockImplementation(hangingSsh);
        const run = meshCli(['exec', 'portfolio-site', 'make']);
        await vi.advanceTimersByTimeAsync(59_000);
        expect(sshProc().kill).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(2_000);
        await run;
        expect(sshProc().kill).toHaveBeenCalledWith('SIGTERM');
        expect(output(error)).toContain('timed out after 60000ms');
      } finally {
        vi.useRealTimers();
      }
    });

    it("passes a --timeout inside the remote command through untouched", async () => {
      await meshCli(['exec', 'portfolio-site', 'curl', '--timeout', '5', 'https://example.test']);
      expect(error).not.toHaveBeenCalled();
      expect(remoteCommand()).toMatch(/ curl --timeout 5 https:\/\/example\.test$/);
    });

    it.each([['0'], ['591'], ['1.5'], ['soon']])('refuses --timeout %s without running anything', async (value) => {
      await meshCli(['exec', 'portfolio-site', '--timeout', value, 'make']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('`--timeout` takes whole seconds from 1 to 590');
      expect(process.exitCode).toBe(1);
    });
  });

  // The hand-made detach (nohup … &) is refused; a job is the one way to run
  // work that outlives the session.
  describe('jobs', () => {
    const remoteCommand = () => spawn.mock.calls[0][1].at(-1);
    const echoJobId = () => vi.mocked(spawn).mockImplementation((_cmd, args) => {
      const id = /echo "([A-Za-z0-9-]+)"$/.exec(args.at(-1))?.[1];
      return fakeSsh(id ? `${id}\n` : 'mail\n');
    });

    it('refuses a command that backgrounds itself and names --detach', async () => {
      await meshCli(['exec', 'portfolio-site', 'nohup', 'make', 'release', '&']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('backgrounds itself');
      expect(output(error)).toContain('total-recall mesh exec portfolio-site --detach <command>');
      expect(process.exitCode).toBe(1);
    });

    it('starts a job with --detach, carrying the command intact, and prints its id', async () => {
      echoJobId();
      await meshCli(['exec', 'portfolio-site', '--detach', 'make', 'release', '&&', 'echo', "it's done"]);
      expect(error.mock.calls.map((c) => c.join(' ')).join('\n')).toContain('Follow it with: total-recall mesh job portfolio-site');
      expect(spawn).toHaveBeenCalledTimes(1);
      const launcher = remoteCommand();
      const payload = /printf %s '([A-Za-z0-9+/=]+)'/.exec(launcher)[1];
      expect(Buffer.from(payload, 'base64').toString('utf8')).toBe("make release && echo 'it'\\''s done'");
      expect(launcher).toContain('setsid');
      const id = output(log).trim();
      expect(id).toMatch(/^\d{14}-[0-9a-f]{8}$/);
      expect(sshTarget(spawn.mock.calls[0][1])).toBe('root@100.64.0.1');
    });

    it('returns the job as JSON with --json', async () => {
      echoJobId();
      await meshCli(['exec', 'portfolio-site', '--detach', 'make', '--json']);
      expect(JSON.parse(output(log))).toMatchObject({ node: 'portfolio-site', state: 'started', job: expect.stringMatching(/^\d{14}-/) });
    });

    it('refuses --timeout together with --detach', async () => {
      await meshCli(['exec', 'portfolio-site', '--detach', '--timeout', '60', 'make']);
      expect(spawn).not.toHaveBeenCalled();
      expect(output(error)).toContain('a `--detach` job runs until it ends');
    });

    it("exits with the job's own code once it is done", async () => {
      vi.mocked(spawn).mockImplementation(() => fakeSsh('state=done exit=3\n---\nlast line\n'));
      await meshCli(['job', 'portfolio-site', '20261129174500-1a2b3c4d']);
      expect(output(log)).toContain('20261129174500-1a2b3c4d: done, exit 3');
      expect(output(log)).toContain('last line');
      expect(process.exitCode).toBe(3);
    });

    it('exits 75 while the job still runs', async () => {
      vi.mocked(spawn).mockImplementation(() => fakeSsh('state=running\n---\n'));
      await meshCli(['job', 'portfolio-site', '20261129174500-1a2b3c4d', '--json']);
      expect(JSON.parse(output(log))).toMatchObject({ state: 'running', exit_code: null });
      expect(process.exitCode).toBe(75);
    });

    it.each([['--wait', '571'], ['--wait', '0'], ['--tail', '2001']])('refuses %s %s', async (flag, value) => {
      await meshCli(['job', 'portfolio-site', '20261129174500-1a2b3c4d', flag, value]);
      expect(spawn).not.toHaveBeenCalled();
      expect(process.exitCode).toBe(1);
    });
  });

  describe('ssh', () => {
    const sshCalls = () => spawnSync.mock.calls.filter(([cmd]) => cmd === 'ssh');

    it.each(LISTED)('connects to the node named by %s', async (_label, target, login, asksRegistry) => {
      await meshCli(['ssh', target, 'uptime']);
      expect(error).not.toHaveBeenCalled();
      expect(sshCalls()).toHaveLength(1);
      expect(sshTarget(sshCalls()[0][1])).toBe(login);
      expect(headscaleFetch).toHaveBeenCalledTimes(asksRegistry ? 1 : 0);
    });

    it('still refuses this machine when it is named by its node id', async () => {
      await meshCli(['ssh', '2']);
      expect(sshCalls()).toHaveLength(0);
      expect(output(error)).toContain('is this machine');
      expect(process.exitCode).toBe(1);
    });
  });

  describe('access', () => {
    it.each(LISTED)('shows the access of the node named by %s', async (_label, target, login) => {
      await meshCli(['access', target]);
      expect(error).not.toHaveBeenCalled();
      expect(JSON.parse(output(log))).toMatchObject({ target: login, complete: true });
    });

    it('shows a registry-only node as reachable by address but missing a login', async () => {
      await meshCli(['access', 'vault-box']);
      expect(JSON.parse(output(log))).toMatchObject({ host: '100.64.0.9', complete: false, target: null });
    });
  });

  describe('ping', () => {
    it.each(LISTED)('probes the node named by %s', async (_label, target, login) => {
      await meshCli(['ping', target]);
      expect(error).not.toHaveBeenCalled();
      const address = login.split('@')[1];
      expect(throttledFetch).toHaveBeenCalledWith(expect.stringContaining(`http://${address}:`), {}, 5000);
      expect(output(log)).toContain(`(${address})`);
    });

    it('reports this machine as local when it is named by its node id', async () => {
      await meshCli(['ping', '2']);
      expect(throttledFetch).not.toHaveBeenCalled();
      expect(output(log)).toContain('is this local node');
    });
  });
});
