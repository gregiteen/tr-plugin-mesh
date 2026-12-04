import { describe, it, expect, vi } from 'vitest';
vi.mock('./mesh-activity.mjs', () => ({ getLocalPresence: () => ({ node_id: 'local', mesh_ip: '100.64.0.2' }), resolveActiveDevice: () => null }));
vi.mock('./mesh-auth.mjs', () => ({ getMeshSyncAuthorization: async () => 'Bearer disposable-fixture' }));
vi.mock('./mesh.mjs', () => ({ ensureMeshStatus: vi.fn(async () => null), getMeshPeers: () => [], meshVaultRoot: () => '/fixture/vault', listEnrichedMeshNodes: () => [
  { hostname: 'server', ip: '100.64.0.3', online: true, brain_port: 3900 },
  { hostname: 'phone', ip: '100.64.0.4', online: true, brain_port: null },
], execMeshCommand: vi.fn() }));
import { getMeshPresence, dispatchMesh } from './presence.mjs';
describe('presence service selection', () => {
  it('uses the recorded peer service port and never guesses a port for an unconfigured device', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, json: async () => ({ node_id: 'server', mesh_ip: '100.64.0.3', timestamp: new Date().toISOString(), user_active: false, idle_seconds: null }) }));
    const result = await getMeshPresence({ fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith('http://100.64.0.3:3900/api/mesh/presence/local', expect.any(Object));
    expect(result.peers.find(peer => peer.node_id === 'phone')).toMatchObject({ state: 'unavailable', error: expect.stringContaining('No valid presence service port') });
  });
});

// Dispatch checked its target by exact DNS name or address, so a name `mesh
// nodes` prints (the machine's own hostname) was "Unknown mesh target" even
// though exec accepted it.
describe('dispatch target resolution', () => {
  const presence = { local: { node_id: 'macmini.mesh.example.test' }, active_device: null };
  const deps = (overrides = {}) => ({
    getPresence: async () => presence,
    resolveNode: vi.fn(async () => ({ hostname: 'cloud.mesh.example.test', ip: '100.64.0.1' })),
    isSelf: vi.fn(() => false),
    executeLocal: vi.fn(async () => ({ success: true, exitCode: 0 })),
    executeRemote: vi.fn(async () => ({ success: true, exitCode: 0 })),
    ...overrides,
  });

  it('accepts any name the shared resolver accepts', async () => {
    const d = deps();
    const result = await dispatchMesh({ target: 'portfolio-site', command: 'hostname' }, d);
    expect(d.resolveNode).toHaveBeenCalledWith('portfolio-site');
    expect(d.executeRemote).toHaveBeenCalledWith('portfolio-site', 'hostname');
    expect(result).toMatchObject({ success: true, is_local: false, target_node: 'portfolio-site' });
  });

  it('refuses what the resolver refuses, a shared name included', async () => {
    const d = deps({ resolveNode: vi.fn(async () => { throw Object.assign(new Error('"localhost" matches more than one mesh node'), { code: 'MESH_NODE_AMBIGUOUS' }); }) });
    await expect(dispatchMesh({ target: 'localhost', command: 'hostname' }, d)).rejects.toThrow('matches more than one mesh node');
    expect(d.executeRemote).not.toHaveBeenCalled();
    expect(d.executeLocal).not.toHaveBeenCalled();
  });

  it('runs on this machine when the resolved node is this machine', async () => {
    const d = deps({ isSelf: vi.fn(() => true) });
    const result = await dispatchMesh({ target: '2', command: 'hostname' }, d);
    expect(d.executeLocal).toHaveBeenCalledWith('hostname');
    expect(d.executeRemote).not.toHaveBeenCalled();
    expect(result.is_local).toBe(true);
  });

  it("runs locally for 'local' or this machine's presence name without asking the resolver", async () => {
    for (const target of ['local', 'macmini.mesh.example.test']) {
      const d = deps();
      const result = await dispatchMesh({ target, command: 'hostname' }, d);
      expect(d.resolveNode).not.toHaveBeenCalled();
      expect(result.is_local).toBe(true);
    }
  });
});
