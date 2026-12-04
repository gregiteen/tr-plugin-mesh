import { beforeEach, describe, expect, it, vi } from 'vitest';
import { execFile } from 'node:child_process';

// SELF-102: every CLI command and plugin operation is a fresh process. The
// status read became asynchronous, so the synchronous getters saw nothing and
// this machine read as an offline, vault-only node. Each test starts from an
// empty cache and goes through the same entry points a fresh process uses.

vi.mock('node:child_process', () => {
  const mocked = { execFile: vi.fn(), spawn: vi.fn(), spawnSync: vi.fn() };
  return { ...mocked, default: mocked };
});
vi.mock('./vfs-documents.mjs', () => ({
  defaultVaultRoot: () => '/nonexistent/vault',
  listVfsDocuments: () => [],
  listVfsDocumentsUnder: () => [],
  findVfsDocument: () => null,
  findVfsDocumentByType: () => null,
  findVfsDocumentByPath: () => null,
}));
vi.mock('./headscale-client.mjs', async (importOriginal) => ({
  ...(await importOriginal()),
  describeHeadscaleAvailability: vi.fn(async () => ({ configured: false })),
  headscaleFetch: vi.fn(async () => ({ nodes: [] })),
}));
vi.mock('./mesh-enroll.mjs', () => ({ getEnrollmentStatus: vi.fn(async () => ({ state: 'enrolled' })) }));

const { clearMeshStatusCache, resolveMeshNode, isSelfNode, isMeshAvailable } = await import('./mesh.mjs');
const { meshStatus } = await import('./status.mjs');
const { getLeaderInfo } = await import('./leader-election.mjs');

const STATUS = {
  BackendState: 'Running',
  Self: { HostName: 'macmini', DNSName: 'macmini.mesh.example.test.', TailscaleIPs: ['100.64.0.2'], Online: true, OS: 'macOS' },
  Peer: {
    laptop: { HostName: 'laptop', DNSName: 'laptop.mesh.example.test.', TailscaleIPs: ['100.64.0.5'], Online: false, OS: 'linux' },
  },
};

describe('fresh process: this machine is never reported offline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearMeshStatusCache();
    delete process.env.TR_LEADER_IP;
    vi.mocked(execFile).mockImplementation((_bin, args, _opts, cb) => {
      // Answer on a later tick, as the real daemon does, so nothing can read a
      // result the caller did not wait for.
      setImmediate(() => cb(null, args?.[0] === 'status' ? JSON.stringify(STATUS) : '', ''));
    });
  });

  it('starts with nothing read, so a synchronous getter alone sees no mesh', () => {
    expect(isMeshAvailable()).toBe(false);
  });

  it.each(['macmini', 'macmini.mesh.example.test', '100.64.0.2'])('resolves %s to this machine, online', async (name) => {
    const node = await resolveMeshNode(name);
    expect(isSelfNode(node)).toBe(true);
    expect(node.online).toBe(true);
    expect(node.vault_only).toBeFalsy();
  });

  it('keeps an offline peer offline', async () => {
    const node = await resolveMeshNode('laptop');
    expect(isSelfNode(node)).toBe(false);
    expect(node.online).toBe(false);
  });

  it('reports the mesh available and this machine online in status', async () => {
    const status = await meshStatus({ brain: '/nonexistent/brain' });
    expect(status.network_available).toBe(true);
    const self = status.nodes.find((node) => node.self);
    expect(self).toMatchObject({ ip: '100.64.0.2', online: true, network_state: 'online' });
    expect(status.nodes.find((node) => node.ip === '100.64.0.5')).toMatchObject({ network_state: 'offline' });
  });

  it('elects a leader instead of seeing an empty mesh', async () => {
    const leader = await getLeaderInfo();
    expect(leader).toMatchObject({ ip: '100.64.0.2' });
  });
});
