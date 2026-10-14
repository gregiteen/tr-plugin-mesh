import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  allowedKeys,
  identifyCaller,
  isKeyAllowed,
  loadPolicy,
  parseWhois,
  resetIdentityCache,
  shortNodeName,
} from './mesh-identity.mjs';

const WHOIS = JSON.stringify({
  Node: { ComputedName: 'beta', Name: 'beta.tailnet.test.', Tags: ['tag:server'] },
  UserProfile: { LoginName: 'Greg@Example.com' },
});

describe('parseWhois', () => {
  it('extracts node, user and tags', () => {
    expect(parseWhois(WHOIS)).toEqual({ node: 'beta', user: 'greg@example.com', tags: ['tag:server'] });
  });
  it('rejects output that does not name a machine', () => {
    expect(parseWhois('{}')).toBeNull();
    expect(parseWhois('not json')).toBeNull();
  });
  it('shortens fully qualified names', () => {
    expect(shortNodeName('Mini.tailnet.test.')).toBe('mini');
  });
});

describe('identifyCaller', () => {
  beforeEach(resetIdentityCache);

  it('reports loopback as the local machine without asking the daemon', async () => {
    const whois = () => {
      throw new Error('must not be called');
    };
    expect(await identifyCaller('::ffff:127.0.0.1', { whois })).toMatchObject({ node: 'self', local: true });
  });

  it('refuses addresses outside the mesh range', async () => {
    expect(await identifyCaller('8.8.8.8', { whois: async () => WHOIS })).toBeNull();
  });

  it('identifies a mesh peer and caches the answer', async () => {
    let calls = 0;
    const whois = async () => (calls++, WHOIS);
    expect((await identifyCaller('100.64.0.2', { whois })).node).toBe('beta');
    await identifyCaller('100.64.0.2', { whois });
    expect(calls).toBe(1);
  });

  it('does not cache failures and returns null', async () => {
    let calls = 0;
    const whois = async () => {
      calls++;
      throw new Error('daemon busy');
    };
    expect(await identifyCaller('100.64.0.3', { whois })).toBeNull();
    await identifyCaller('100.64.0.3', { whois });
    expect(calls).toBe(2);
  });
});

describe('grants', () => {
  const beta = { node: 'beta', user: 'greg@example.com', tags: ['tag:server'] };
  const policy = {
    grants: [
      { node: 'beta', keys: ['OPENAI_*', 'STRIPE_KEY'] },
      { tag: 'tag:ci', keys: ['DEPLOY_TOKEN'] },
      { keys: ['EVERYONE'] },
    ],
  };

  it('allows exact keys and prefix patterns for the matching node', () => {
    expect(isKeyAllowed(beta, 'OPENAI_API_KEY', policy)).toBe(true);
    expect(isKeyAllowed(beta, 'STRIPE_KEY', policy)).toBe(true);
  });
  it('denies keys with no grant, and other nodes', () => {
    expect(isKeyAllowed(beta, 'DEPLOY_TOKEN', policy)).toBe(false);
    expect(isKeyAllowed({ ...beta, node: 'gamma' }, 'STRIPE_KEY', policy)).toBe(false);
  });
  it('treats a grant with no selector as matching nobody', () => {
    expect(isKeyAllowed(beta, 'EVERYONE', policy)).toBe(false);
  });
  it('matches by tag', () => {
    expect(isKeyAllowed({ node: 'x', user: null, tags: ['tag:ci'] }, 'DEPLOY_TOKEN', policy)).toBe(true);
  });
  it('denies an unidentified caller and allows the local machine', () => {
    expect(isKeyAllowed(null, 'STRIPE_KEY', policy)).toBe(false);
    expect(isKeyAllowed({ node: 'self', local: true, tags: [] }, 'ANY', policy)).toBe(true);
  });
  it('filters a key list to what is allowed', () => {
    expect(allowedKeys(beta, ['OPENAI_X', 'NOPE', 'STRIPE_KEY'], policy)).toEqual(['OPENAI_X', 'STRIPE_KEY']);
  });
  it('loads a missing or broken policy as grant-nothing', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-policy-'));
    expect(loadPolicy(dir)).toEqual({ grants: [] });
    fs.mkdirSync(path.join(dir, 'config'));
    fs.writeFileSync(path.join(dir, 'config', 'mesh-secrets-policy.json'), '{oops');
    expect(loadPolicy(dir)).toEqual({ grants: [] });
    fs.writeFileSync(path.join(dir, 'config', 'mesh-secrets-policy.json'), JSON.stringify(policy));
    expect(loadPolicy(dir).grants).toHaveLength(3);
  });
});

import { grantKeys, revokeKeys, savePolicy } from './mesh-identity.mjs';

describe('grant management', () => {
  it('creates a grant and merges later keys without duplicates', () => {
    let policy = grantKeys({ grants: [] }, { node: 'Mini.tailnet.test' }, ['A', 'B']);
    policy = grantKeys(policy, { node: 'mini' }, ['B', 'C']);
    expect(policy.grants).toEqual([{ node: 'mini', keys: ['A', 'B', 'C'] }]);
  });
  it('refuses a grant with no selector or no keys', () => {
    expect(() => grantKeys({ grants: [] }, {}, ['A'])).toThrow('cannot apply to everyone');
    expect(() => grantKeys({ grants: [] }, { node: 'x' }, [])).toThrow('at least one key');
  });
  it('revokes some keys, dropping the grant when none remain', () => {
    let policy = grantKeys({ grants: [] }, { node: 'mini' }, ['A', 'B']);
    policy = revokeKeys(policy, { node: 'mini' }, ['A']);
    expect(policy.grants).toEqual([{ node: 'mini', keys: ['B'] }]);
    expect(revokeKeys(policy, { node: 'mini' }, ['B']).grants).toEqual([]);
  });
  it('revokes a whole grant when no keys are named, leaving others', () => {
    let policy = grantKeys({ grants: [] }, { node: 'mini' }, ['A']);
    policy = grantKeys(policy, { tag: 'tag:ci' }, ['Z']);
    expect(revokeKeys(policy, { node: 'mini' }).grants).toEqual([{ tag: 'tag:ci', keys: ['Z'] }]);
  });
  it('saves the policy privately and it round-trips through loadPolicy', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-save-'));
    savePolicy(dir, grantKeys({ grants: [] }, { node: 'mini' }, ['A']));
    expect(loadPolicy(dir).grants).toEqual([{ node: 'mini', keys: ['A'] }]);
    expect(fs.statSync(path.join(dir, 'config', 'mesh-secrets-policy.json')).mode & 0o077).toBe(0);
  });
});

import { grantsCli } from '../cli/grants.mjs';

describe('grants cli', () => {
  it('adds, lists and removes through the command', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-cli-'));
    const lines = [];
    const out = (line) => lines.push(JSON.parse(line));
    await grantsCli(['add', '--node', 'mini', 'OPENAI_*', 'STRIPE_KEY'], dir, out);
    await grantsCli(['list'], dir, out);
    expect(lines[1].grants).toEqual([{ node: 'mini', keys: ['OPENAI_*', 'STRIPE_KEY'] }]);
    await grantsCli(['remove', '--node', 'mini', 'STRIPE_KEY'], dir, out);
    expect(loadPolicy(dir).grants[0].keys).toEqual(['OPENAI_*']);
    await expect(grantsCli(['add', 'KEY'], dir, out)).rejects.toThrow('cannot apply to everyone');
    await expect(grantsCli(['add', '--bogus'], dir, out)).rejects.toThrow('Unknown option');
  });
});
