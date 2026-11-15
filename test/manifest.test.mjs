import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));

test('manifest identifies the plugin', () => {
  assert.equal(manifest.id, "mesh");
  assert.match(manifest.version, /^[0-9]+\.[0-9]+\.[0-9]+/);
  assert.equal(manifest.license, 'MIT');
});

test('every file the manifest references exists', () => {
  const refs = [manifest.cli?.handler, manifest.compile?.generator, manifest.ui?.design_tokens, ...(manifest.skills || []).map((s) => s.path), ...(manifest.ui?.elements || []).map((e) => e.module)].filter(Boolean);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(root, ref)), `missing ${ref}`);
});

test('mesh capabilities reference actual declared operations and runtime owners', () => {
  assert.equal(manifest.mesh.version, 1);
  const operations = new Set(manifest.cli.subcommands.map(row => row.name));
  for (const capability of manifest.mesh.provides) {
    assert.ok(operations.has(capability.operation), capability.id);
    assert.ok(manifest.runtime.modules[capability.runtime], capability.runtime);
  }
  for (const endpoint of manifest.mesh.endpoints) {
    const file = manifest.runtime.modules[endpoint.runtime];
    assert.ok(file && fs.existsSync(path.join(root, file)));
    assert.match(endpoint.path, /^\/api\/mesh\//);
    assert.equal(endpoint.authentication, 'mesh peer');
  }
  assert.equal(new Set(manifest.mesh.integrations.map(row => row.id)).size, manifest.mesh.integrations.length);
});

// From a terminal, core attaches an interactive command to it with no runner timeout; a remote
// shell or sign-in under the 30 s default was killed and its output held until the end.
test('ssh is an interactive terminal session; scripted operations stay bounded', () => {
  const operations = new Map(manifest.cli.subcommands.map(row => [row.name, row]));
  assert.equal(operations.get('ssh').interactive, true);
  assert.equal(operations.get('ssh').timeout_ms, undefined);
  for (const [name, row] of operations) if (name !== 'ssh') assert.notEqual(row.interactive, true, name);
});

test('package and manifest versions match', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.version, pkg.version);
});

test('leader status and pin have distinct effects, and enrollment output is terminal text', () => {
  const operations = new Map(manifest.cli.subcommands.map(row => [row.name, row]));
  assert.equal(operations.get('leader').effect, 'read');
  assert.equal(operations.get('leader-pin').effect, 'write');
  assert.equal(operations.get('preauthkey').output, 'text');
  assert.equal(operations.get('preauthkey').sensitive_output, true);
  assert.equal(operations.get('token-status').effect, 'read');
  assert.equal(operations.get('token').effect, 'write');
});
