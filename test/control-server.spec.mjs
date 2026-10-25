import { describe, it, expect } from 'vitest';
import { meshTargetOf, patchConfig, parseChecksum, provisionHeadscale, updateHeadscale, shellQuote, installConsole, updateConsole, consoleConfig } from '../capability/control-server.mjs';

const target = { name: 'vps-1', host: '203.0.113.10', user: 'root', port: 22, domain: 'hs.example.com' };
const SHA = 'a'.repeat(64);
const EXAMPLE = [
  'server_url: http://127.0.0.1:8080', 'listen_addr: 127.0.0.1:8080', 'acme_email: ""', 'tls_letsencrypt_hostname: ""',
  'policy:', '  mode: file', '  path: ""', 'dns:', '  base_domain: example.com'
].join('\n');
const fetchJson = (tag) => async () => ({ tag_name: tag });
const fetchText = async () => `${SHA}  headscale_0.30.0_linux_amd64.deb\n${SHA}  headscale_0.30.0_linux_arm64.deb\n`;

/** Scripted host: first matching rule wins; every command is recorded. */
function host(rules) {
  const calls = [];
  const exec = async (script, opts = {}) => {
    calls.push({ script, stdin: opts.stdin });
    for (const [re, reply] of rules) if (re.test(script)) return typeof reply === 'function' ? reply(script, opts) : reply;
    return { code: 0, stdout: '', stderr: '' };
  };
  return { exec, calls, ran: (re) => calls.some((c) => re.test(c.script)) };
}
const ok = (stdout = '') => ({ code: 0, stdout, stderr: '' });
const bad = (stderr) => ({ code: 1, stdout: '', stderr });
const pre = (o = {}) => Object.entries({ OS: 'debian 12', ARCH: 'x86_64', UID: '0', HEADSCALE: '', CONFIG: '0', SYSTEMD: '/usr/bin/systemctl', ...o }).map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
const freshRules = () => [
  [/os-release/, ok(pre())],
  [/example\.yaml|config-example/, ok(EXAMPLE)],
  [/users list/, ok(JSON.stringify([{ id: 7, name: 'owner' }]))],
  [/apikeys create/, ok('"hskey-api-test"')],
  [/preauthkeys create/, ok(JSON.stringify({ key: 'pre-key' }))]
];
const common = { checkDns: async () => {}, fetchJson: fetchJson('v0.30.0'), fetchText, wait: async () => {} };

describe('meshTargetOf', () => {
  const rec = { name: 'a', ssh: { host: 'h.example.com', user: 'deploy', port: 2222 }, domain: 'HS.Example.com' };
  it('accepts a complete deployment and normalizes the domain', () => {
    expect(meshTargetOf(rec)).toEqual({ name: 'a', host: 'h.example.com', user: 'deploy', port: 2222, domain: 'hs.example.com' });
  });
  it('rejects missing or unsafe host, user, port or domain', () => {
    expect(meshTargetOf({ name: 'a' })).toBeNull();
    expect(meshTargetOf({ ...rec, domain: undefined })).toBeNull();
    expect(meshTargetOf({ ...rec, domain: 'localhost' })).toBeNull();
    expect(meshTargetOf({ ...rec, ssh: { ...rec.ssh, host: 'a b; rm -rf /' } })).toBeNull();
    expect(meshTargetOf({ ...rec, ssh: { ...rec.ssh, user: '$(x)' } })).toBeNull();
    expect(meshTargetOf({ ...rec, ssh: { ...rec.ssh, port: 70000 } })).toBeNull();
  });
});

describe('config and checksum helpers', () => {
  it('patches exactly the intended lines', () => {
    const out = patchConfig(EXAMPLE, { serverUrl: 'https://hs.example.com', domain: 'hs.example.com', baseDomain: 'mesh.hs.example.com', email: 'a@b.co' });
    expect(out).toContain('server_url: https://hs.example.com');
    expect(out).toContain('listen_addr: 0.0.0.0:443');
    expect(out).toContain('tls_letsencrypt_hostname: "hs.example.com"');
    expect(out).toContain('acme_email: "a@b.co"');
    expect(out).toContain('  mode: database');
    expect(out).toContain('  base_domain: mesh.hs.example.com');
  });
  it('fails loudly when upstream changes a line it patches', () => {
    expect(() => patchConfig(EXAMPLE.replace('listen_addr', 'listen_address'), { serverUrl: 'x', domain: 'd', baseDomain: 'b' })).toThrow(/config example changed/);
    expect(() => patchConfig(EXAMPLE.replace('  mode: file', '  mode: db'), { serverUrl: 'x', domain: 'd', baseDomain: 'b' })).toThrow(/policy mode/);
  });
  it('reads a checksum and rejects a missing or malformed one', () => {
    expect(parseChecksum(`${SHA}  f.deb\n`, 'f.deb')).toBe(SHA);
    expect(() => parseChecksum(`${SHA}  other.deb\n`, 'f.deb')).toThrow(/No checksum/);
    expect(() => parseChecksum('zz  f.deb\n', 'f.deb')).toThrow(/No checksum/);
  });
  it('quotes shell arguments', () => {
    expect(shellQuote("o'brien")).toBe(`'o'\\''brien'`);
  });
});

describe('provisionHeadscale', () => {
  it('installs, configures, starts and bootstraps in order and returns the credentials', async () => {
    const h = host(freshRules());
    const r = await provisionHeadscale(target, { exec: h.exec, ...common });
    expect(r).toMatchObject({ controlUrl: 'https://hs.example.com', version: 'v0.30.0', user: 'owner', userId: 7, apiKey: 'hskey-api-test', preAuthKey: 'pre-key' });
    const order = ['os-release', 'sha256sum -c', 'config-example', 'cat > /etc/headscale/config.yaml', 'configtest', 'systemctl restart headscale', '/health', 'users create', 'apikeys create', 'preauthkeys create --user 7'];
    const idx = order.map((s) => h.calls.findIndex((c) => c.script.includes(s)));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    expect(h.calls[idx[3]].stdin).toContain('mode: database');
    expect(h.calls.some((c) => c.script.includes(SHA))).toBe(true);
    // Regression (real host, 2026-10-25): the package starts Headscale on the example
    // config at install; `enable --now` kept that process, so the written config never loaded.
    expect(h.ran(/enable --now headscale/)).toBe(false);
  });
  it('refuses a host that already has Headscale', async () => {
    const h = host([[/os-release/, ok(pre({ HEADSCALE: '/usr/bin/headscale' }))]]);
    await expect(provisionHeadscale(target, { exec: h.exec, ...common })).rejects.toThrow(/already installed or configured/);
    expect(h.ran(/apt-get/)).toBe(false);
  });
  it('refuses an existing config file, an old OS and an unknown architecture', async () => {
    await expect(provisionHeadscale(target, { exec: host([[/os-release/, ok(pre({ CONFIG: '1' }))]]).exec, ...common })).rejects.toThrow(/already installed/);
    await expect(provisionHeadscale(target, { exec: host([[/os-release/, ok(pre({ OS: 'ubuntu 20.04' }))]]).exec, ...common })).rejects.toThrow(/Unsupported host OS/);
    await expect(provisionHeadscale(target, { exec: host([[/os-release/, ok(pre({ ARCH: 'riscv64' }))]]).exec, ...common })).rejects.toThrow(/Unsupported architecture/);
  });
  it('does not mistake an absent headscale for a present one when other probe lines exist', async () => {
    const h = host(freshRules());
    await expect(provisionHeadscale(target, { exec: h.exec, ...common })).resolves.toMatchObject({ user: 'owner' });
  });
  it('refuses a host without systemd', async () => {
    await expect(provisionHeadscale(target, { exec: host([[/os-release/, ok(pre({ SYSTEMD: '' }))]]).exec, ...common })).rejects.toThrow(/no systemd/);
  });
  it('stops before touching the host when DNS does not match', async () => {
    const h = host(freshRules());
    await expect(provisionHeadscale(target, { exec: h.exec, ...common, checkDns: async () => { throw new Error('hs.example.com does not resolve'); } })).rejects.toThrow(/does not resolve/);
    expect(h.calls).toEqual([]);
  });
  it('stops when the checksum, install, configtest or health step fails', async () => {
    await expect(provisionHeadscale(target, { exec: host([[/sha256sum -c/, bad('FAILED')], ...freshRules()]).exec, ...common })).rejects.toThrow(/Install failed/);
    await expect(provisionHeadscale(target, { exec: host([[/configtest/, bad('bad key')], ...freshRules()]).exec, ...common })).rejects.toThrow(/configtest failed: bad key/);
    const h = host([[/\/health/, bad('refused')], ...freshRules()]);
    await expect(provisionHeadscale(target, { exec: h.exec, ...common, wait: async () => {} })).rejects.toThrow(/not answering/);
    expect(h.ran(/users create/)).toBe(false);
  });
});

describe('updateHeadscale', () => {
  const installed = (v) => [/headscale version; uname/, ok(`headscale version v${v}\nx86_64\nactive\n`)];
  const users = [/users list/, ok(JSON.stringify([{ name: 'owner' }]))];
  const trialOk = [/serve > /, ok('users=1\n')];
  const trialBad = [/serve > /, { code: 1, stdout: 'users=0\n', stderr: '' }];
  const run = (rules, extra = {}) => { const h = host(rules); return { h, p: updateHeadscale(target, { exec: h.exec, ...common, ...extra }) }; };

  it('does nothing when already current', async () => {
    const { h, p } = run([installed('0.30.0')]);
    expect(await p).toEqual({ updated: false, current: '0.30.0', latest: '0.30.0' });
    expect(h.ran(/apt-get/)).toBe(false);
  });
  it('reports an available update without changing anything in check mode', async () => {
    const { h, p } = run([installed('0.29.4')], { checkOnly: true });
    expect(await p).toMatchObject({ updated: false, available: true, current: '0.29.4', latest: '0.30.0' });
    expect(h.calls).toHaveLength(1);
  });
  it('stages, trials on a database copy, then switches and verifies', async () => {
    const { h, p } = run([installed('0.29.4'), trialOk, [/headscale users list -o json; headscale version/, ok('[]\nheadscale version v0.30.0')], users]);
    expect(await p).toEqual({ updated: true, current: '0.29.4', latest: '0.30.0' });
    const at = (re) => h.calls.findIndex((c) => re.test(c.script));
    expect(at(/\.backup/)).toBeGreaterThan(-1);
    expect(at(/\.backup/)).toBeLessThan(at(/serve > /));
    expect(at(/serve > /)).toBeLessThan(at(/apt-get install -y \.\/headscale/));
    expect(at(/apt-get install -y \.\/headscale/)).toBeLessThan(at(/headscale version$/));
  });
  it('cleans up staging and never switches when staging fails', async () => {
    const { h, p } = run([installed('0.29.4'), [/dpkg-deb -x/, bad('E: Unable to locate package sqlite3')]]);
    await expect(p).rejects.toThrow(/Staging the new version failed: E: Unable to locate/);
    expect(h.ran(/rm -rf \/var\/lib\/headscale\/staging$/)).toBe(true);
    expect(h.ran(/apt-get install -y \.\/headscale/)).toBe(false);
  });
  it('refreshes package lists before installing sqlite3', async () => {
    const { h, p } = run([installed('0.29.4'), trialBad, users]);
    await p;
    expect(h.calls.find((c) => /dpkg-deb -x/.test(c.script)).script).toMatch(/apt-get update -qq && .*apt-get install -y sqlite3/);
  });
  it('leaves the running server untouched when the trial fails', async () => {
    const { h, p } = run([installed('0.29.4'), trialBad, users]);
    const r = await p;
    expect(r.updated).toBe(false);
    expect(r.aborted).toMatch(/not touched/);
    expect(h.ran(/apt-get install -y \.\/headscale/)).toBe(false);
    expect(h.ran(/systemctl restart/)).toBe(false);
  });
  it('rolls back the binary and database when the switch is unhealthy', async () => {
    let healthChecks = 0;
    const { h, p } = run([installed('0.29.4'), trialOk, users, [/https:\/\/hs\.example\.com\/health/, () => (++healthChecks <= 20 ? bad('down') : ok())]]);
    await expect(p).rejects.toThrow(/restored 0\.29\.4 .* and verified it/);
    expect(h.ran(/cp \S*rollback\/headscale-0\.29\.4 \/usr\/bin\/headscale/)).toBe(true);
    expect(h.ran(/cp \S*rollback\/db-0\.29\.4-\S+ \/var\/lib\/headscale\/db\.sqlite/)).toBe(true);
  });
  it('says so plainly when the rollback commands fail', async () => {
    const { p } = run([installed('0.29.4'), trialOk, users, [/\/health/, bad('down')], [/systemctl stop headscale/, bad('cannot stop')]]);
    await expect(p).rejects.toThrow(/rollback commands failed \(cannot stop\).*saved binary and database/);
  });
  it('distinguishes a completed restore whose public health check is down', async () => {
    const { p } = run([installed('0.29.4'), trialOk, users, [/\/health/, bad('down')]]);
    await expect(p).rejects.toThrow(/restored 0\.29\.4 .* but its public health check is not answering/);
  });
  it('refuses an unsupported host or a missing install', async () => {
    await expect(run([[/headscale version; uname/, ok('headscale version v0.29.4\nriscv64\nactive\n')]]).p).rejects.toThrow(/Unsupported architecture/);
    await expect(run([[/headscale version; uname/, bad('not found')]]).p).rejects.toThrow(/Reading the installed version failed/);
  });
});

describe('admin console', () => {
  const rel = (tag) => async () => ({ tag_name: tag });
  const fast = { wait: async () => {} };

  it('writes a loopback-only config whose cookie secret lives in its own file', () => {
    const c = consoleConfig('hs.example.com');
    expect(c).toContain('host: "127.0.0.1"');
    expect(c).toContain('cookie_secret_path: "/etc/headplane/cookie_secret"');
    expect(c).not.toMatch(/cookie_secret:\s/);
    expect(c).toContain('url: "https://hs.example.com"');
  });
  it('installs Docker if needed, pulls the pinned release, starts it on the host network and verifies the login page', async () => {
    const h = host([[/login'?$/, ok('200')], [/curl -s -o \/dev\/null -w/, ok('200')], [/image inspect/, ok('ghcr.io/tale/headplane@sha256:abc')]]);
    const r = await installConsole(target, { exec: h.exec, fetchJson: rel('v0.7.1'), ...fast });
    expect(r).toEqual({ consoleVersion: 'v0.7.1', consoleImage: 'ghcr.io/tale/headplane@sha256:abc' });
    expect(h.ran(/apt-get install -y docker\.io/)).toBe(true);
    expect(h.ran(/docker pull -q ghcr\.io\/tale\/headplane:0\.7\.1/)).toBe(true);
    const run = h.calls.find((c) => /docker run -d --name headplane/.test(c.script)).script;
    expect(run).toContain('--add-host hs.example.com:127.0.0.1');
    expect(run).toContain('--restart unless-stopped');
    expect(h.calls.find((c) => /cat > \/etc\/headplane\/config\.yaml/.test(c.script)).stdin).toContain('127.0.0.1');
  });
  it('fails when the console never answers', async () => {
    const h = host([[/curl -s -o \/dev\/null -w/, ok('502')]]);
    await expect(installConsole(target, { exec: h.exec, fetchJson: rel('v0.7.1'), ...fast })).rejects.toThrow(/cannot reach Headscale/);
    expect(h.ran(/\/admin\/healthz/)).toBe(true);
  });
  it('a console failure does not fail provisioning', async () => {
    const h = host(freshRules());
    const r = await provisionHeadscale(target, { exec: h.exec, ...common, installConsoleFn: async () => { throw new Error('docker unavailable'); } });
    expect(r.controlUrl).toBe('https://hs.example.com');
    expect(r.consoleError).toBe('docker unavailable');
  });
  it('updates the console only when a newer release exists and restores the previous image on failure', async () => {
    const same = host([[/docker inspect headplane/, ok('ghcr.io/tale/headplane:0.7.1')]]);
    expect(await updateConsole(target, { exec: same.exec, fetchJson: rel('v0.7.1'), ...fast })).toEqual({ consoleUpdated: false, consoleVersion: 'v0.7.1' });
    const good = host([[/docker inspect headplane/, ok('ghcr.io/tale/headplane:0.7.1')], [/curl -s -o \/dev\/null -w/, ok('200')]]);
    expect(await updateConsole(target, { exec: good.exec, fetchJson: rel('v0.8.0'), ...fast })).toEqual({ consoleUpdated: true, consoleVersion: 'v0.8.0' });
    const broken = host([[/docker inspect headplane/, ok('ghcr.io/tale/headplane:0.7.1')], [/curl -s -o \/dev\/null -w/, ok('502')]]);
    await expect(updateConsole(target, { exec: broken.exec, fetchJson: rel('v0.8.0'), ...fast })).rejects.toThrow(/restored ghcr\.io\/tale\/headplane:0\.7\.1/);
    expect(broken.calls.filter((c) => /docker run -d --name headplane/.test(c.script)).pop().script).toContain('headplane:0.7.1');
    const none = host([[/docker inspect headplane/, bad('No such object')]]);
    expect(await updateConsole(target, { exec: none.exec, fetchJson: rel('v0.8.0'), ...fast })).toMatchObject({ consoleUpdated: false });
  });
});
