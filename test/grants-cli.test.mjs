import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.TR_PACKAGE_ROOT ||= path.join(os.homedir(), 'github/total-recall');
const { grantsCli } = await import('../src/cli/grants.mjs');

function brain() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mesh-grants-'));
  fs.mkdirSync(path.join(dir, 'config'), { recursive: true });
  return dir;
}

test('--repo stores a repo:<name> grant', async () => {
  const dir = brain();
  const out = [];
  await grantsCli(['add', '--node', 'macmini', '--repo', 'portfolio-site', 'github_token'], dir, (s) => out.push(s), () => {});
  const listed = [];
  await grantsCli(['list'], dir, (s) => listed.push(s));
  const policy = JSON.parse(listed[0]);
  assert.deepEqual(policy.grants, [{ node: 'macmini', keys: ['repo:portfolio-site', 'github_token'] }]);
});

test('granting * warns that a leak would mean rotating everything', async () => {
  const dir = brain();
  const warnings = [];
  await grantsCli(['add', '--node', 'macmini', '*'], dir, () => {}, (s) => warnings.push(s));
  assert.match(warnings[0], /every secret/);
  assert.match(warnings[0], /--repo/);
});

test('a named-key grant does not warn', async () => {
  const dir = brain();
  const warnings = [];
  await grantsCli(['add', '--node', 'macbook', 'github_token'], dir, () => {}, (s) => warnings.push(s));
  assert.equal(warnings.length, 0);
});
