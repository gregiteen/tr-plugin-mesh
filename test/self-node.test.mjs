import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';

// The core modules resolve their host runtime (vault, brain) through the
// package root; tests point it at a checkout the way grants-cli.test.mjs does.
process.env.TR_PACKAGE_ROOT ||= path.join(os.homedir(), 'github/total-recall');

const { isSelfNode } = await import('../src/core/mesh.mjs');

// `isSelfNode` is what stops `mesh ssh`/`mesh exec` from tunnelling a machine
// into itself. These cases pin the two ways it can go wrong: refusing a real
// peer, and — the reason this guard exists at all — comparing a short label
// derived from an ADDRESS, where every host on a shared range agrees on the
// first octet.

const self = { hostname: 'macmini.mesh.example.test', ip: '100.64.0.2', self: true };

test('the machine itself is recognised by flag, address and hostname', () => {
  assert.equal(isSelfNode({ self: true }, self), true);
  assert.equal(isSelfNode({ hostname: 'macmini.mesh.example.test' }, self), true);
  assert.equal(isSelfNode({ ip: '100.64.0.2' }, self), true);
});

test('a MagicDNS name matches in qualified or bare form', () => {
  assert.equal(isSelfNode({ hostname: 'macmini.mesh.example.test' }, self), true);
  assert.equal(isSelfNode({ hostname: 'macmini' }, self), true);
  assert.equal(isSelfNode({ hostname: 'MACMINI.mesh.example.test' }, self), true);
  assert.equal(isSelfNode({ hostname: 'macmini.mesh.example.test.' }, self), true);
});

test('a peer on the same range is never mistaken for self', () => {
  // The regression: '100.64.0.1'.split('.')[0] === '100' also matches self's
  // address, so a short-label comparison refuses a perfectly good peer.
  assert.equal(isSelfNode({ hostname: 'cloud.mesh.example.test', ip: '100.64.0.1' }, self), false);
  assert.equal(isSelfNode({ ip: '100.64.0.1' }, self), false);
  assert.equal(isSelfNode({ hostname: 'cloud.mesh.example.test' }, self), false);
  assert.equal(isSelfNode({ hostname: 'cloud' }, self), false);
});

test('sharing a first label is not the same machine', () => {
  assert.equal(isSelfNode({ hostname: 'macmini-2.mesh.example.test' }, self), false);
  assert.equal(isSelfNode({ hostname: 'macminix' }, self), false);
});

test('an unknown or absent self never claims a node is local', () => {
  assert.equal(isSelfNode({ hostname: 'cloud' }, null), false);
  assert.equal(isSelfNode({ hostname: 'cloud' }, undefined), false);
  assert.equal(isSelfNode(null, self), false);
  assert.equal(isSelfNode(undefined, self), false);
});

test('IPv6 identities match exactly and do not collide by prefix', () => {
  const v6 = { hostname: 'macmini', ip: 'fd7a:115c:a1e0::2', self: true };
  assert.equal(isSelfNode({ ip: 'fd7a:115c:a1e0::2' }, v6), true);
  assert.equal(isSelfNode({ ip: 'fd7a:115c:a1e0::3' }, v6), false);
});
