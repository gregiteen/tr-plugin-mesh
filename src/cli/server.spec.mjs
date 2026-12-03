import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PluginStateStore } from '../ssss-store.mjs';

vi.mock('../core/config.mjs', () => ({ default: { brainDir: '/nonexistent-set-in-test' } }));
vi.mock('../core/credentials.mjs', () => ({ saveCredential: vi.fn() }));
const { default: server, targetFromArgs, saveTarget, loadTarget, enrollThisMachine, copyToClipboard } = await import('./server.mjs');

let dir;
let out;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mesh-server-'));
  out = [];
  vi.spyOn(console, 'log').mockImplementation((m) => out.push(m));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); fs.rmSync(dir, { recursive: true, force: true }); });

describe('targetFromArgs', () => {
  it('builds a target and rejects incomplete input', () => {
    expect(targetFromArgs(['init', '--host', 'h.example.com', '--domain', 'hs.example.com', '--user', 'deploy', '--port', '2200']))
      .toMatchObject({ host: 'h.example.com', user: 'deploy', port: 2200, domain: 'hs.example.com' });
    expect(() => targetFromArgs(['init', '--host', 'h.example.com'])).toThrow(/valid SSH host and a public domain/);
  });
});

describe('saved target', () => {
  it('round-trips without secrets and is private', () => {
    const t = { name: 'a', host: 'h.example.com', user: 'root', port: 22, domain: 'hs.example.com' };
    saveTarget(t, dir);
    const store = new PluginStateStore(path.join(dir, 'mesh-server.json'), 'mesh');
    expect(store.read(null)).toEqual(t);
    expect(fs.existsSync(path.join(dir, 'mesh-server.json'))).toBe(false);
    expect(fs.statSync(store.documentPath).mode & 0o077).toBe(0);
    expect(loadTarget(dir)).toEqual(t);
    expect(loadTarget(path.join(dir, 'none'))).toBeNull();
  });
});

describe('enrollThisMachine', () => {
  it('reports a missing client, and passes the key by file, never argv', () => {
    expect(enrollThisMachine('https://x', 'k', () => ({ error: new Error('ENOENT') }))).toEqual({ enrolled: false, reason: expect.stringMatching(/not installed/) });
    const calls = [];
    const run = (cmd, args) => { calls.push(args); return { status: 0 }; };
    expect(enrollThisMachine('https://x', 'secret-key', run)).toEqual({ enrolled: true });
    const up = calls.find((a) => a[0] === 'up');
    expect(up.join(' ')).not.toContain('secret-key');
    expect(up.some((a) => a.startsWith('--authkey=file:'))).toBe(true);
    expect(fs.existsSync(up.find((a) => a.startsWith('--authkey=file:')).slice(15))).toBe(false);
  });
});

describe('server command', () => {
  it('init provisions, saves the API key through the credential store and never prints secrets', async () => {
    const save = vi.fn(async () => ({ saved: true }));
    const provision = vi.fn(async () => ({ controlUrl: 'https://hs.example.com', version: 'v0.30.0', user: 'owner', apiKey: 'API-SECRET', preAuthKey: 'PRE-SECRET' }));
    await server(['init', '--host', 'h.example.com', '--domain', 'hs.example.com'], { provision, save, dir, enroll: () => ({ enrolled: false, reason: 'x' }) });
    expect(save).toHaveBeenCalledWith({ key: 'HEADSCALE_API_KEY', value: 'API-SECRET', configuration: { controlUrl: 'https://hs.example.com' } });
    const printed = out.join('\n');
    expect(printed).not.toContain('API-SECRET');
    expect(printed).not.toContain('PRE-SECRET');
    expect(JSON.parse(printed)).toMatchObject({ controlUrl: 'https://hs.example.com', apiKeySaved: true });
    expect(loadTarget(dir)).toMatchObject({ domain: 'hs.example.com' });
  });
  it('init does not claim success when provisioning fails', async () => {
    const save = vi.fn();
    await expect(server(['init', '--host', 'h.example.com', '--domain', 'hs.example.com'], { provision: async () => { throw new Error('boom'); }, save, dir })).rejects.toThrow('boom');
    expect(save).not.toHaveBeenCalled();
  });
  it('update with --if-provisioned is silent when nothing is provisioned', async () => {
    const update = vi.fn();
    await server(['update', '--if-provisioned'], { update, dir });
    expect(update).not.toHaveBeenCalled();
    expect(out).toEqual([]);
  });
  it('update without a recorded server and without the flag is an error', async () => {
    await expect(server(['update'], { update: vi.fn(), dir })).rejects.toThrow(/mesh server init/);
  });
  it('rejects unknown subcommands', async () => {
    await expect(server(['nope'])).rejects.toThrow(/server </);
  });
  it('console creates a login key, copies it without printing it, and opens the tunnel', async () => {
    saveTarget({ name: 'a', host: 'h.example.com', user: 'root', port: 22, domain: 'hs.example.com' }, dir);
    const copied = [];
    const tunnels = [];
    await server(['console'], { dir, exec: async () => ({ code: 0, stdout: 'hskey-api-SECRET\n', stderr: '' }), copy: (k) => { copied.push(k); return true; }, tunnel: (t, p) => tunnels.push([t.host, p]) });
    expect(copied).toEqual(['hskey-api-SECRET']);
    expect(out.join('\n')).not.toContain('SECRET');
    expect(JSON.parse(out[0])).toMatchObject({ url: 'http://localhost:3000/admin', loginKey: expect.stringMatching(/clipboard/) });
    expect(tunnels).toEqual([['h.example.com', 3000]]);
  });
  it('console refuses without a provisioned server and validates the local port', async () => {
    await expect(server(['console'], { dir })).rejects.toThrow(/mesh server init/);
    saveTarget({ name: 'a', host: 'h.example.com', user: 'root', port: 22, domain: 'hs.example.com' }, dir);
    await expect(server(['console', '--local-port', '80'], { dir })).rejects.toThrow(/local-port/);
  });
  it('update reports the console result alongside the control server', async () => {
    saveTarget({ name: 'a', host: 'h.example.com', user: 'root', port: 22, domain: 'hs.example.com' }, dir);
    await server(['update'], { dir, update: async () => ({ updated: false }), updateConsole: async () => ({ consoleUpdated: true, consoleVersion: 'v0.8.0' }) });
    expect(JSON.parse(out[0])).toEqual({ updated: false, console: { consoleUpdated: true, consoleVersion: 'v0.8.0' } });
  });
  it('copyToClipboard tries the available clipboard tools and reports failure', () => {
    expect(copyToClipboard('x', () => ({ status: 0 }))).toBe(true);
    expect(copyToClipboard('x', () => ({ error: new Error('ENOENT') }))).toBe(false);
  });
});
