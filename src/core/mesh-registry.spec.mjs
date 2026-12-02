import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument, serializeDocument } from '@gregiteen/ssss-cli/frontmatter';
import { composeRegistryLayers, loadRegistries, verifyRegistryLock } from '@gregiteen/ssss-cli/registry';
import { createValidator } from '@gregiteen/ssss-cli/validator';
import { afterEach, describe, expect, it } from 'vitest';
import { registerLanMeshNodes } from './lan-discovery.mjs';
import { processViaPackageKernel } from './ssss-kernel-bridge.mjs';

const registryDir = new URL('../../registry/', import.meta.url);
const registry = loadRegistries(fileURLToPath(registryDir));
const extension = JSON.parse(fs.readFileSync(new URL('extensions/mesh.json', registryDir), 'utf8'));
const lock = JSON.parse(fs.readFileSync(new URL('ssss-registry.lock.json', registryDir), 'utf8'));
const validator = createValidator({ registrySet: registry });
const timestamp = '2026-12-01T00:00:00Z';
const node = {
  type: 'mesh_node', title: 'Test peer', description: 'Legacy mesh peer', timestamp,
  hostname: 'test-peer.example', ip: null, access: { ssh_user: 'operator' },
};
const device = {
  type: 'device', title: 'Paired device', description: 'Device credential reference', timestamp,
  id: 'device-1', name: 'Test device', kind: 'tablet', platform: 'test', key_id: 'key-1',
  paired_at: timestamp, last_seen: null, status: 'active',
};

describe('Mesh registry', () => {
  it('resolves existing names and qualified names with tenant-private portability', () => {
    expect(verifyRegistryLock(registry, lock).valid).toBe(true);
    for (const record of [node, device]) {
      const result = validator.validateData(record);
      expect(result).toMatchObject({ valid: true, type: `mesh:${record.type}` });
      expect(validator.resolve(result.type)).toMatchObject({ portability: 'tenant_private' });
    }
    expect(validator.resolve('device').required_fields).not.toContain('key');
    expect(validator.resolve('device').optional_fields).not.toContain('key');
  });

  it('refuses missing or invalid required values', () => {
    expect(validator.validateData({ ...node, hostname: ' ' }).field_errors).toEqual([
      expect.objectContaining({ field: 'hostname' }),
    ]);
    expect(validator.validateData({ ...device, kind: 'server', key_id: null }).field_errors)
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ field: 'kind' }),
        expect.objectContaining({ field: 'key_id' }),
      ]));
  });

  it('refuses registry collisions and detects lock drift after a schema change', () => {
    expect(() => composeRegistryLayers({ core: registry.core, installed: [extension],
      repository: [{ ...extension, registry: 'duplicate' }],
    })).toThrow(/mesh_node.*collides/);
    const changed = composeRegistryLayers({ core: registry.core, installed: [{ ...extension, version: '1.0.1' }] });
    expect(verifyRegistryLock(changed, lock).valid).toBe(false);
  });
});

describe('Mesh SSSS write path', () => {
  let vault;
  afterEach(() => { if (vault) fs.rmSync(vault, { recursive: true, force: true }); });

  it('registers a LAN node through the Mesh writer and patches it in place', async () => {
    vault = fs.mkdtempSync(path.join(os.tmpdir(), 'mesh-registry-spec-'));
    const host = { ip: '192.168.202.5', tr_reachable: true };
    const { results: [first] } = await registerLanMeshNodes([host], { vaultRoot: vault });
    expect(first).toMatchObject({ written: true, action: 'created' });
    const { results: [second] } = await registerLanMeshNodes([host], { vaultRoot: vault });
    expect(second).toMatchObject({ written: true, action: 'patched', path: first.path });
    const saved = parseDocument(fs.readFileSync(path.join(vault, first.path), 'utf8'));
    expect(saved.data).toMatchObject({ type: 'mesh_node', ip: host.ip, transports: ['lan'] });
    expect(validator.validateData(saved.data)).toMatchObject({ valid: true, type: 'mesh:mesh_node' });
  });

  it('commits a legacy-format node and refuses a patch that would erase its identity', async () => {
    vault = fs.mkdtempSync(path.join(os.tmpdir(), 'mesh-registry-spec-'));
    const vfsPath = 'system/mesh-nodes/test-peer.md';
    const envelope = { workspace_id: 'mesh-spec', path: vfsPath, actor: { role: 'system' } };
    const create = await processViaPackageKernel({ ...envelope, type: 'operation',
      idempotency_key: 'create-node', content: serializeDocument(node, 'Owner notes'),
    }, vault);
    expect(create).toMatchObject({ success: true, validation: { type: 'mesh:mesh_node' } });

    const patch = await processViaPackageKernel({ ...envelope, type: 'patch',
      idempotency_key: 'refuse-invalid-node', patches: { hostname: null },
    }, vault);
    expect(patch).toMatchObject({ success: false, validation: { valid: false } });
    expect(patch.validation.errors).toEqual(expect.arrayContaining([expect.stringContaining('hostname')]));
    const saved = parseDocument(fs.readFileSync(path.join(vault, vfsPath), 'utf8'));
    expect(saved.data).toMatchObject({ type: 'mesh_node', hostname: node.hostname, access: node.access });
    expect(saved.body.trim()).toBe('Owner notes');
  });
});
