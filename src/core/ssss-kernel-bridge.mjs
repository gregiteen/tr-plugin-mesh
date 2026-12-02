import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createEngine } from '@gregiteen/ssss-cli/engine';
import { loadRegistries, verifyRegistryLock } from '@gregiteen/ssss-cli/registry';
import { importHostModule } from '../host-runtime.mjs';

const registryDir = new URL('../../registry/', import.meta.url);
const registrySet = loadRegistries(fileURLToPath(registryDir));
const lock = JSON.parse(readFileSync(new URL('ssss-registry.lock.json', registryDir), 'utf8'));
const verification = verifyRegistryLock(registrySet, lock);
if (!verification.valid) throw new Error(`Mesh SSSS registry lock mismatch: expected ${verification.expected_integrity}, found ${verification.actual_integrity}`);

// The host bridge registers a generic mesh_node. Compose the Mesh definition
// directly while keeping the host's principal mapping and the canonical vault.
const { mapTrPrincipal } = await importHostModule('src/core/ssss-kernel-bridge.mjs');
const engine = createEngine({ registrySet });

export function processViaPackageKernel(envelope, vaultRoot, options = {}) {
  return engine.processOperation(envelope, vaultRoot, {
    ...options,
    principal: mapTrPrincipal(envelope, options, vaultRoot),
  });
}
