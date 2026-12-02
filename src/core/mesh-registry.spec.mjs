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
const example = name => parseDocument(fs.readFileSync(new URL(`examples/${name}.md`, registryDir), 'utf8')).data;

describe('Mesh registry', () => {
  it('resolves the stored and qualified node type with tenant-private portability', () => {
    expect(verifyRegistryLock(registry, lock).valid).toBe(true);
    for (const record of [node, example('node-valid-stored'), example('node-valid-qualified')]) {
      expect(validator.validateData(record)).toMatchObject({ valid: true, type: 'mesh:mesh_node' });
    }
    expect(validator.resolve('mesh_node')).toMatchObject({ portability: 'tenant_private' });
    expect(validator.resolve('mesh_node').required_fields)
      .toEqual(expect.arrayContaining(['type', 'title', 'description', 'timestamp', 'hostname']));
    expect(Object.keys(extension.document_primitives)).toEqual(['mesh_node']);
  });

  it('refuses missing identity, missing universal fields and types another owner ships', () => {
    expect(validator.validateData({ ...node, hostname: ' ' }).field_errors).toEqual([
      expect.objectContaining({ field: 'hostname' }),
    ]);
    expect(validator.validateData(example('node-invalid-no-hostname')))
      .toMatchObject({ valid: false, field_errors: [expect.objectContaining({ field: 'hostname' })] });
    expect(validator.validateData(example('node-invalid-no-description')))
      .toMatchObject({ valid: false, field_errors: [expect.objectContaining({ field: 'description' })] });
    for (const type of ['device', 'device:record']) {
      const result = validator.validateData({ ...example('device-invalid-not-mesh'), type });
      expect(result.valid).toBe(false);
      expect(result.errors.join(' ')).toMatch(/Unknown SSSS primitive/);
    }
  });

  it('refuses registry collisions and detects lock drift after a schema change', () => {
    expect(() => composeRegistryLayers({ core: registry.core, installed: [extension],
      repository: [{ ...extension, registry: 'duplicate' }],
    })).toThrow(/mesh_node.*collides/);
    const changed = composeRegistryLayers({ core: registry.core, installed: [{ ...extension, version: '9.9.9' }] });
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
  it('keeps the host protocol-path rule and envelope preparation', async () => {
    vault = fs.mkdtempSync(path.join(os.tmpdir(), 'mesh-registry-spec-'));
    const base = { workspace_id: 'mesh-spec', type: 'operation' };
    const protocol = await processViaPackageKernel({ ...base, path: 'references/ssss-spec.md', actor: { role: 'optimizer' },
      idempotency_key: 'refuse-protocol', content: serializeDocument(node, ''),
    }, vault);
    expect(protocol).toMatchObject({ success: false, validation: { valid: false } });
    expect(protocol.validation.errors[0]).toMatch(/requires admin role/);
    expect(fs.existsSync(path.join(vault, 'references/ssss-spec.md'))).toBe(false);

    const { description, timestamp: omitted, ...bare } = node;
    const vfsPath = 'system/mesh-nodes/bare-peer.md';
    const create = await processViaPackageKernel({ ...base, path: vfsPath, actor: { role: 'system' },
      idempotency_key: 'create-bare-node', content: serializeDocument(bare, ''),
    }, vault);
    expect(create).toMatchObject({ success: true, validation: { type: 'mesh:mesh_node' } });
    const saved = parseDocument(fs.readFileSync(path.join(vault, vfsPath), 'utf8'));
    expect(saved.data.description).toBe(node.title);
    expect(saved.data.timestamp).toEqual(expect.any(String));
  });
});
