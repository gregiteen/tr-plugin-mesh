import { describe, it, expect, vi } from 'vitest';
vi.mock('./mesh-activity.mjs', () => ({ getLocalPresence: () => ({ node_id: 'local', mesh_ip: '100.64.0.2' }), resolveActiveDevice: () => null }));
vi.mock('./mesh-auth.mjs', () => ({ getMeshSyncAuthorization: async () => 'Bearer disposable-fixture' }));
vi.mock('./mesh.mjs', () => ({ getMeshPeers: () => [], meshVaultRoot: () => '/fixture/vault', listEnrichedMeshNodes: () => [
  { hostname: 'server', ip: '100.64.0.3', online: true, brain_port: 3900 },
  { hostname: 'phone', ip: '100.64.0.4', online: true, brain_port: null },
], execMeshCommand: vi.fn() }));
import { getMeshPresence } from './presence.mjs';
describe('presence service selection', () => {
  it('uses the recorded peer service port and never guesses a port for an unconfigured device', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, json: async () => ({ node_id: 'server', mesh_ip: '100.64.0.3', timestamp: new Date().toISOString(), user_active: false, idle_seconds: null }) }));
    const result = await getMeshPresence({ fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith('http://100.64.0.3:3900/api/mesh/presence/local', expect.any(Object));
    expect(result.peers.find(peer => peer.node_id === 'phone')).toMatchObject({ state: 'unavailable', error: expect.stringContaining('No valid presence service port') });
  });
});
