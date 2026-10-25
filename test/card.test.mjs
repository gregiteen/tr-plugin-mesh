import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => undefined, define: () => {} };
const { asObject, joinNodes, meshVerdict } = await import('../ui/card.js');

const node = (over) => ({ hostname: 'a', ip: '100.64.0.2', online: true, access_state: 'configured', ...over });
const connected = { state: 'connected', control: { verified: true }, nodes: [node()] };
const probe = (over) => ({ hostname: 'a', ip: '100.64.0.2', reachable: true, ...over });

test('asObject takes the first balanced JSON value after banner text', () => {
  assert.deepEqual(asObject('log line\n{"a":{"b":"}"}}\ntrailing'), { a: { b: '}' } });
  assert.equal(asObject('no json here'), null);
  assert.equal(asObject('{broken'), null);
});

test('a node the doctor did not probe is unprobed, never reachable', () => {
  const [n] = joinNodes(connected, []);
  assert.equal(n.reach, 'unprobed');
  assert.equal(n.label, 'Not probed');
});

test('severity names execution and login failures while offline remains neutral', () => {
  const status = { nodes: [node({ hostname: 'u' }), node({ hostname: 'o', online: false }), node({ hostname: 'l', access_state: 'missing' })] };
  const doctor = [probe({ hostname: 'u', ip: undefined, reachable: false, sshConfigured: true }), probe({ hostname: 'o', ip: undefined }), probe({ hostname: 'l', ip: undefined })];
  const by = Object.fromEntries(joinNodes({ ...status, nodes: status.nodes.map((x) => ({ ...x, ip: x.hostname })) }, doctor.map((p) => ({ ...p, ip: p.hostname }))).map((n) => [n.hostname, n]));
  assert.equal(by.u.label, 'Stops at Run');
  assert.equal(by.o.label, 'Offline');
  assert.equal(by.l.label, 'Stops at Login');
  assert.equal(by.o.tone, 'neutral');
  assert.ok(by.u.severity > by.l.severity && by.l.severity > by.o.severity);
});

test('recorded-only nodes are not counted as live', () => {
  const v = meshVerdict({ ...connected, nodes: [node({ vault_only: true, online: false })] }, [], { leader: {} });
  assert.equal(v.tone, 'neutral');
});

test('the verdict never reports healthy from missing data', () => {
  assert.equal(meshVerdict(null, null, null).tone, 'neutral');
  assert.equal(meshVerdict({ state: 'down' }, [], {}).tone, 'danger');
  assert.equal(meshVerdict({ state: 'connected', control: { verified: false } }, [], {}).tone, 'danger');
  assert.equal(meshVerdict(connected, null, null).tone, 'warn');
  assert.equal(meshVerdict(connected, [probe()], { leader: {} }).tone, 'ok');
});
