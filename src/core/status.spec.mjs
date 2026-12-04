import { execFile } from 'node:child_process';
import { afterEach, expect, it, vi } from 'vitest';
import { clearMeshStatusCache } from './mesh.mjs';
import { meshStatus } from './status.mjs';

vi.mock('node:child_process', async (importOriginal) => ({
  ...await importOriginal(),
  execFile: vi.fn(),
}));

vi.mock('./headscale-client.mjs', () => ({
  describeHeadscaleAvailability: async () => ({ configured: false }),
  headscaleFetch: vi.fn(),
}));

vi.mock('./mesh-enroll.mjs', () => ({
  getEnrollmentStatus: async () => ({ state: 'enrolled' }),
}));

vi.mock('./vfs-documents.mjs', () => ({
  defaultVaultRoot: () => '/fixture/mesh-vault',
  findVfsDocumentByPath: () => null,
  listVfsDocumentsUnder: () => [],
}));

const liveStatus = {
  BackendState: 'Running',
  Self: { ID: '2', DNSName: 'node-self.mesh.', TailscaleIPs: ['100.64.0.2'], Online: true },
  Peer: {},
};

afterEach(() => {
  clearMeshStatusCache();
  vi.resetAllMocks();
});

function respondWith(error, status) {
  vi.mocked(execFile).mockImplementationOnce((_binary, _args, _options, callback) => {
    setImmediate(() => callback(error, status ? JSON.stringify(status) : '', ''));
  });
}

it('waits for a fresh local node before returning a cold fleet observation', async () => {
  respondWith(null, liveStatus);

  const status = await meshStatus();
  expect(status.network_available).toBe(true);
  expect(status.nodes).toEqual([
    expect.objectContaining({ id: '2', self: true, online: true, vault_only: false }),
  ]);
  expect(execFile).toHaveBeenCalledTimes(1);
});

it('reports an unavailable observation when refresh fails after a successful read', async () => {
  respondWith(null, liveStatus);
  expect((await meshStatus()).network_available).toBe(true);
  respondWith(new Error('Tailscale unavailable'));

  const status = await meshStatus();
  expect(status.network_available).toBe(false);
  expect(status.nodes.some(node => node.self)).toBe(false);
  expect(execFile).toHaveBeenCalledTimes(2);
});
