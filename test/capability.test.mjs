import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { builtinModules } from 'node:module';
import { createControlServer, createHeadscaleApi, buildMeshSshPolicy } from '../capability/index.mjs';

const capDir = new URL('../capability/', import.meta.url);
const files = fs.readdirSync(capDir).filter((f) => f.endsWith('.mjs'));
const target = { name: 'vps-1', host: '203.0.113.10', user: 'root', port: 22, domain: 'hs.example.net' };
const json = (data, status = 200) => ({ ok: status < 300, status, statusText: String(status), headers: { get: () => 'application/json' }, json: async () => data, text: async () => JSON.stringify(data) });

test('the capability imports only Node built-ins and its own files', () => {
  const builtins = new Set(builtinModules.flatMap((m) => [m, `node:${m}`]));
  for (const f of files) {
    const text = fs.readFileSync(new URL(f, capDir), 'utf8');
    for (const [, spec] of text.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)) {
      assert.ok(builtins.has(spec) || /^\.\/[A-Za-z0-9_-]+\.mjs$/.test(spec), `${f} imports ${spec}`);
    }
    assert.doesNotMatch(text, /total-recall|TOTAL_RECALL|TR_[A-Z_]+|process\.env|importHostModule|loadPluginModule/, `${f} reaches the host`);
  }
});

test('createControlServer refuses an incomplete or unsafe target before any command runs', () => {
  const exec = async () => { throw new Error('must not run'); };
  assert.throws(() => createControlServer({ exec }), /target/);
  assert.throws(() => createControlServer({ target: { ...target, domain: undefined }, exec }), /domain/);
  assert.throws(() => createControlServer({ target: { ...target, host: 'a; rm -rf /' }, exec }), /SSH host/);
});

test('every lifecycle step runs through the injected command runner', async () => {
  const scripts = [];
  const exec = async (script) => { scripts.push(script); return script.startsWith('headscale version') ? { code: 0, stdout: 'v0.30.0\nx86_64\nactive\n', stderr: '' } : { code: 0, stdout: '', stderr: '' }; };
  const server = createControlServer({ target, exec, fetchJson: async () => ({ tag_name: 'v0.30.0' }) });
  assert.equal(server.target.domain, 'hs.example.net');
  const result = await server.update({ checkOnly: true });
  assert.deepEqual(result, { updated: false, current: '0.30.0', latest: '0.30.0' });
  assert.ok(scripts.length > 0 && scripts.every((s) => typeof s === 'string'));
});

test('provision stops at preflight on an unsupported host and changes nothing', async () => {
  const scripts = [];
  const exec = async (script) => { scripts.push(script); return { code: 0, stdout: 'OS=alpine 3.20\nARCH=x86_64\nUID=0\nHEADSCALE=\nCONFIG=0\nSYSTEMD=\n', stderr: '' }; };
  const server = createControlServer({ target, exec, checkDns: async () => {} });
  await assert.rejects(server.provision(), /Unsupported host OS alpine/);
  assert.equal(scripts.length, 1);
});

test('createHeadscaleApi requires an explicit https URL and key', () => {
  assert.throws(() => createHeadscaleApi({ token: 'k' }), /URL is required/);
  assert.throws(() => createHeadscaleApi({ url: 'http://hs.example.net', token: 'k' }), /HTTPS/);
  assert.throws(() => createHeadscaleApi({ url: 'https://hs.example.net' }), /API key/);
  assert.doesNotThrow(() => createHeadscaleApi({ url: 'http://127.0.0.1:8080', token: 'k', fetch: async () => json({}) }));
});

test('API calls carry the bearer key through the injected transport', async () => {
  const calls = [];
  const api = createHeadscaleApi({ url: 'https://hs.example.net/', token: 'hs-key', fetch: async (url, init) => { calls.push({ url, init }); return url.endsWith('/user') ? json({ users: [{ id: 3, name: 'owner' }] }) : json({ preAuthKey: { key: 'pre-1' } }); } });
  const minted = await api.createPreAuthKey({ ttlMinutes: 5 });
  assert.equal(minted.key, 'pre-1');
  assert.equal(minted.user, '3');
  assert.equal(calls[0].url, 'https://hs.example.net/api/v1/user');
  assert.equal(calls[1].init.method, 'POST');
  assert.equal(calls[1].init.headers.Authorization, 'Bearer hs-key');
  assert.equal(calls[1].init.timeoutMs, 10_000);
});

test('an empty policy table reads as unset, a transport failure still throws', async () => {
  const unset = createHeadscaleApi({ url: 'https://hs.example.net', token: 'k', fetch: async () => json({ message: 'policy not found' }, 500) });
  assert.deepEqual(await unset.getPolicy(), { policy: null, updatedAt: null, configured: false, unset: true, raw: null });
  const down = createHeadscaleApi({ url: 'https://hs.example.net', token: 'k', fetch: async () => json({}, 401) });
  await assert.rejects(down.getPolicy(), (err) => err.status === 401);
});

test('the default mesh policy excludes root unless asked', () => {
  assert.deepEqual(buildMeshSshPolicy().ssh[0].users, ['autogroup:nonroot']);
  assert.deepEqual(buildMeshSshPolicy({ allowRoot: true }).ssh[0].users, ['autogroup:nonroot', 'root']);
});
