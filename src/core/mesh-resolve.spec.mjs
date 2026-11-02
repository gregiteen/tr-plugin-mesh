import { describe, expect, it, vi } from 'vitest';
import { isSelfNode, matchMeshNode, resolveMeshNode } from './mesh.mjs';

// `mesh nodes` prints whatever the control server calls a machine — its own
// reported hostname — and its node id. The resolver used to know only the DNS
// name, so a droplet listed as `portfolio-site` (id 1) answered "No mesh node
// matches" in every command but `ssh`. These cases pin each identity a listed
// node can be typed back as. Neutral fixtures; no real device names.

const SELF = {
  hostname: 'macmini.mesh.example.test',
  os_hostname: 'macmini',
  ip: '100.64.0.2',
  ips: ['100.64.0.2', 'fd7a:115c:a1e0::2'],
  online: true,
  self: true,
  title: 'macmini.mesh.example.test',
};
const CLOUD = {
  hostname: 'cloud.mesh.example.test',
  os_hostname: 'portfolio-site',
  ip: '100.64.0.1',
  ips: ['100.64.0.1', 'fd7a:115c:a1e0::1'],
  lan_ip: '10.0.0.5',
  online: true,
  self: false,
  title: 'cloud.mesh.example.test',
  access: { ssh_user: 'root' },
};
const BUILD = {
  hostname: 'build.mesh.example.test',
  os_hostname: null,
  ip: '100.64.0.3',
  ips: ['100.64.0.3'],
  online: true,
  self: false,
  title: 'build.mesh.example.test',
};
const NODES = [SELF, CLOUD, BUILD];

const REGISTRY = [
  { id: '1', name: 'portfolio-site', givenName: 'cloud', ipAddresses: ['100.64.0.1', 'fd7a:115c:a1e0::1'] },
  { id: '2', name: 'macmini', givenName: 'macmini', ipAddresses: ['100.64.0.2'] },
  { id: '3', name: 'build-box', givenName: 'build', ipAddresses: ['100.64.0.3'] },
  { id: '9', name: 'vault-box', givenName: 'vault-box', ipAddresses: ['100.64.0.9'], online: true },
];

describe('matchMeshNode', () => {
  it.each([
    ['the machine-reported hostname', 'portfolio-site'],
    ['the DNS label', 'cloud'],
    ['the full DNS name', 'cloud.mesh.example.test'],
    ['the full DNS name with a trailing dot', 'cloud.mesh.example.test.'],
    ['a name in another case', 'Portfolio-Site'],
    ['the mesh IPv4 address', '100.64.0.1'],
    ['the mesh IPv6 address', 'FD7A:115C:A1E0::1'],
    ['the LAN address', '10.0.0.5'],
  ])('resolves a live node by %s without the registry', (_label, target) => {
    expect(matchMeshNode(target, NODES)).toBe(CLOUD);
  });

  it('resolves a name only the registry knows, joined to the live node by address', () => {
    expect(matchMeshNode('build-box', NODES)).toBeNull();
    expect(matchMeshNode('build-box', NODES, REGISTRY)).toBe(BUILD);
  });

  it('resolves the node id `mesh nodes` prints', () => {
    expect(matchMeshNode('1', NODES)).toBeNull();
    expect(matchMeshNode('1', NODES, REGISTRY)).toBe(CLOUD);
    expect(matchMeshNode('3', NODES, REGISTRY)).toBe(BUILD);
  });

  it('builds a node for a registry entry nothing local accounts for', () => {
    const node = matchMeshNode('vault-box', NODES, REGISTRY);
    expect(node).toMatchObject({
      hostname: 'vault-box',
      ip: '100.64.0.9',
      online: true,
      self: false,
      registry_only: true,
      registry_id: '9',
      access: null,
    });
    expect(matchMeshNode('9', NODES, REGISTRY)).toMatchObject({ hostname: 'vault-box' });
  });

  it('keeps the self flag, so a listed name or id for this machine is still refused', () => {
    for (const target of ['macmini', '2', '100.64.0.2']) {
      const node = matchMeshNode(target, NODES, REGISTRY);
      expect(node).toBe(SELF);
      expect(isSelfNode(node, SELF)).toBe(true);
    }
    // Without the local daemon the registry still identifies it by address.
    const registryOnly = matchMeshNode('2', [], REGISTRY);
    expect(registryOnly.self).toBe(false);
    expect(isSelfNode(registryOnly, SELF)).toBe(true);
  });

  it('refuses a name two machines share instead of picking the first', () => {
    const phones = [
      { hostname: 'iphone.mesh.example.test', os_hostname: 'localhost', ip: '100.64.0.7', online: true },
      { hostname: 'ipad.mesh.example.test', os_hostname: 'localhost', ip: '100.64.0.8', online: true },
    ];
    expect(() => matchMeshNode('localhost', phones)).toThrow(/matches more than one mesh node/);
    try {
      matchMeshNode('localhost', phones);
    } catch (err) {
      expect(err.code).toBe('MESH_NODE_AMBIGUOUS');
      expect(err.message).toContain('100.64.0.7');
      expect(err.message).toContain('100.64.0.8');
    }
    // The unique names still resolve.
    expect(matchMeshNode('iphone', phones)).toBe(phones[0]);
  });

  it('prefers the live holder of an address over a stale vault record that kept it', () => {
    const stale = { hostname: 'old-laptop', ip: '100.64.0.1', vault_only: true };
    expect(matchMeshNode('100.64.0.1', [...NODES, stale])).toBe(CLOUD);
    expect(matchMeshNode('old-laptop', [...NODES, stale])).toBe(stale);
  });

  it('never compares the first label of an address', () => {
    const odd = { hostname: '100.example.test', ip: '100.64.0.50', online: true };
    expect(matchMeshNode('100.64.0.99', [odd])).toBeNull();
  });

  it('a stronger tier wins over a weaker one', () => {
    // An exact whole name beats another node's first-label key.
    const a = { hostname: 'box.mesh.example.test', ip: '100.64.0.10', online: true };
    const b = { hostname: 'box', os_hostname: 'box', ip: '100.64.0.11', online: true };
    expect(matchMeshNode('box', [a, b])).toBe(b);
  });

  it('returns null for an empty or unknown reference', () => {
    expect(matchMeshNode('', NODES, REGISTRY)).toBeNull();
    expect(matchMeshNode('nowhere', NODES, REGISTRY)).toBeNull();
  });
});

describe('resolveMeshNode', () => {
  it('answers from local discovery without asking the control server', async () => {
    const fetchRegistry = vi.fn();
    await expect(resolveMeshNode('portfolio-site', { nodes: NODES, fetchRegistry })).resolves.toBe(CLOUD);
    expect(fetchRegistry).not.toHaveBeenCalled();
  });

  it('asks the control server only on a miss', async () => {
    const fetchRegistry = vi.fn().mockResolvedValue(REGISTRY);
    await expect(resolveMeshNode('1', { nodes: NODES, fetchRegistry, brainDir: '/brain' })).resolves.toBe(CLOUD);
    expect(fetchRegistry).toHaveBeenCalledWith('/brain');
  });

  it('says why when the control server could not be asked', async () => {
    const fetchRegistry = vi.fn().mockRejectedValue(new Error('secrets store is locked'));
    await expect(resolveMeshNode('1', { nodes: NODES, fetchRegistry })).rejects.toMatchObject({
      code: 'MESH_NODE_NOT_FOUND',
      message: 'No mesh node matches "1". The control server could not be asked: secrets store is locked',
    });
  });

  it('reports a plain miss when the control server does not know it either', async () => {
    const fetchRegistry = vi.fn().mockResolvedValue(REGISTRY);
    await expect(resolveMeshNode('nowhere', { nodes: NODES, fetchRegistry })).rejects.toMatchObject({
      code: 'MESH_NODE_NOT_FOUND',
      message: 'No mesh node matches "nowhere".',
    });
  });

  it('refuses an empty reference without a network call', async () => {
    const fetchRegistry = vi.fn();
    await expect(resolveMeshNode('  ', { nodes: NODES, fetchRegistry })).rejects.toMatchObject({
      code: 'MESH_NODE_NOT_FOUND',
    });
    expect(fetchRegistry).not.toHaveBeenCalled();
  });
});
