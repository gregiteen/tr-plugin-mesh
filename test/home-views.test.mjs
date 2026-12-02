import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
const meshDeclaration = JSON.parse(fs.readFileSync(new URL('../plugin.json', import.meta.url))).mesh;
const dom = new JSDOM('<!doctype html><body></body>', { url: 'http://localhost/' });
for (const key of ['window', 'document', 'HTMLElement', 'customElements', 'CustomEvent']) globalThis[key] = dom.window[key];
const { MeshHome, joinNodes, meshVerdict } = await import('../ui/home.js');
const status = { configured: true, state: 'connected', control: { verified: true, url: 'https://control.example.test' }, enrollment: { hostname: 'local', state: 'enrolled', backend_state: 'Running' }, nodes: [
  { hostname: 'desktop', ip: '100.64.0.2', online: true, access_state: 'configured', os: 'linux', io: { display: { present: true }, measured_at: '2026-10-01T00:00:00Z' } },
  { hostname: 'phone', ip: '100.64.0.3', online: true, access_state: 'not-configured', os: 'iOS' },
] };
const doctor = [{ hostname: 'desktop', ip: '100.64.0.2', reachable: true, sshConfigured: true, runtimes: ['node'], harnesses: [], tested_runtimes: ['node', 'docker'], tested_harnesses: ['codex'] }];
const source = (data) => ({ ok: true, data, checked_at: '2026-10-25T00:00:00Z' });
async function cardWith(run) {
  const card = new MeshHome();
  card.host = { pluginId: 'mesh', run };
  document.body.append(card);
  await card.read();
  await card.readDoctor();
  return card;
}
const normal = async (op, args) => {
  if (op === 'status') return status;
  if (op === 'nodes') return { nodes: status.nodes };
  if (op === 'token-status') return { present: true };
  if (op === 'doctor') return doctor;
  if (op === 'leader') return { leader: { hostname: 'desktop' } };
  if (op === 'view') return { screen: args[0], declarations: meshDeclaration, sources: { status: source(status), presence: source({ peers: [] }), grants: source({ grants: [] }), policy: source({ policy: { acls: [{ action: 'accept', src: ['*'], dst: ['*:*'] }] } }), agents: source([]), tasks: source({ tasks: [] }), plugins: { ok: false, error: 'Peer unavailable', checked_at: '2026-10-25T00:00:00Z' } } };
  throw new Error('Unexpected operation');
};
test('Home reads Auth and roster independently and waits for the fleet execution action', async () => {
  const home = new MeshHome();
  const calls = [];
  home.host = {
    operations: ['status', 'nodes', 'token-status', 'doctor', 'leader', 'view'],
    async run(operation, args) {
      calls.push(operation);
      return operation === 'token-status' ? { present: true, credential: 'private-fixture' } : normal(operation, args);
    }
  };
  document.body.append(home);
  try {
    await home.read();
    assert.deepEqual(calls.sort(), ['leader', 'nodes', 'status', 'token-status', 'view']);
    assert.match(home.shadowRoot.querySelector('#strip').textContent, /Saved in Auth/);
    assert.doesNotMatch(home.shadowRoot.textContent, /private-fixture/);
    home.shadowRoot.getElementById('verify-fleet').click();
    assert.equal(calls.filter(call => call === 'doctor').length, 1);
  } finally { home.remove(); }
});
test('five domain screens and persistent control details replace command-oriented tabs', async () => {
  const card = await cardWith(normal);
  assert.deepEqual(card.screens.map(s => s.label), ['Machines', 'Flows', 'Placement', 'Boundary', 'Join']);
  assert.match(card.shadowRoot.textContent, /control.example.test/);
  assert.match(card.shadowRoot.textContent, /Control/);
  assert.match(card.shadowRoot.textContent, /Login/);
  card.remove();
});
test('roster opens Remote using an encoded stable ID and preserves link focus', async () => {
  const id = 'A&node=other#fragment';
  const nodes = [{ ...status.nodes[0], id }, { ...status.nodes[1], id: '27', online: false }];
  const card = await cardWith((operation, args) => operation === 'nodes' ? { nodes } : normal(operation, args));
  try {
    const links = [...card.shadowRoot.querySelectorAll('.roster a')];
    assert.equal(links.length, 2);
    assert.equal(links[0].getAttribute('href'), '/remote/?node=A%26node%3Dother%23fragment');
    assert.equal(links[0].target, '_top');
    assert.equal(links[1].getAttribute('href'), '/remote/?node=27');
    assert.equal(links[1].getAttribute('aria-label'), 'Remote for phone');
    links[0].focus();
    card.paint();
    assert.equal(card.shadowRoot.activeElement?.getAttribute('href'), links[0].getAttribute('href'));
  } finally { card.remove(); }
});
test('Remote uses the dashboard handoff when present and states a refusal', async () => {
  const nodes = [{ ...status.nodes[0], id: '8' }];
  const run = (operation, args) => operation === 'nodes' ? { nodes } : normal(operation, args);
  const opened = [];
  const card = await cardWith(run);
  const click = () => {
    const event = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true });
    card.shadowRoot.querySelector('.roster a').dispatchEvent(event);
    return event;
  };
  try {
    card.host = { run, navigate: async href => { opened.push(href); } };
    assert.equal(click().defaultPrevented, true);
    await new Promise(resolve => setTimeout(resolve));
    assert.deepEqual(opened, ['/remote/?node=8']);
    assert.doesNotMatch(card.shadowRoot.querySelector('#errors').textContent, /did not open/);
    card.host = { run, navigate: async () => { throw new Error('Navigation is not available'); } };
    assert.equal(click().defaultPrevented, true);
    await new Promise(resolve => setTimeout(resolve));
    assert.match(card.shadowRoot.querySelector('#errors').textContent, /Remote for desktop did not open: Navigation is not available\. Address: \/remote\/\?node=8/);
  } finally { card.remove(); }
});
test('Remote in an opaque panel with no handoff reports the refusal and keeps the address', async () => {
  const nodes = [{ ...status.nodes[0], id: '8' }];
  const card = await cardWith((operation, args) => operation === 'nodes' ? { nodes } : normal(operation, args));
  const click = () => {
    const event = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true });
    card.shadowRoot.querySelector('.roster a').dispatchEvent(event);
    return event;
  };
  try {
    assert.equal(click().defaultPrevented, false);
    assert.doesNotMatch(card.shadowRoot.querySelector('#errors').textContent, /did not open/);
    globalThis.origin = 'null';
    assert.equal(click().defaultPrevented, true);
    assert.match(card.shadowRoot.querySelector('#errors').textContent, /Remote for desktop did not open: this dashboard version offers panels no navigation\. Address: \/remote\/\?node=8/);
  } finally { delete globalThis.origin; card.remove(); }
});
test('roster offers no Remote link for missing IDs or recorded-only nodes', async () => {
  const nodes = [status.nodes[0], { ...status.nodes[1], id: ' ' }, { hostname: 'retired.example.test', id: '28', vault_only: true }];
  const card = await cardWith((operation, args) => operation === 'nodes' ? { nodes } : normal(operation, args));
  try {
    assert.equal(card.shadowRoot.querySelector('.roster a'), null);
    assert.match(card.shadowRoot.querySelector('.roster').textContent, /recorded-only/);
  } finally { card.remove(); }
});
test('phones are not missing logins and offline nodes are not faults', () => {
  const phone = joinNodes(status, doctor)[1];
  assert.equal(phone.loginApplicable, false);
  const offline = joinNodes({ nodes: [{ ...status.nodes[0], online: false }] }, [])[0];
  assert.equal(offline.tone, 'neutral');
  assert.notEqual(meshVerdict({ ...status, nodes: [] }, [], {}).tone, 'ok');
});
test('IP identity cannot borrow a different peer probe through a duplicate hostname', () => {
  const [node] = joinNodes({ nodes: [status.nodes[0]] }, [{ ...doctor[0], ip: '100.64.0.99' }]);
  assert.equal(node.reach, 'unprobed');
});
test('screen errors stay visible and failed probes stay unknown in placement', async () => {
  const card = await cardWith(normal);
  await card.show('flows');
  assert.match(card.shadowRoot.textContent, /Peer unavailable/);
  card.doctor = [{ ...doctor[0], reachable: false, error: 'Timed out' }];
  await card.show('placement');
  assert.match(card.shadowRoot.textContent, /Unknown/);
  assert.doesNotMatch(card.shadowRoot.textContent, /none found/);
  card.remove();
});
test('boundary and join state unavailable evidence without rendering credentials', async () => {
  const card = await cardWith(normal);
  await card.show('boundary');
  assert.match(card.shadowRoot.textContent, /not readable/i);
  await card.show('join');
  assert.match(card.shadowRoot.textContent, /enrollment key/i);
  assert.equal(card.shadowRoot.querySelector('input[type=password]'), null);
  assert.equal(card.shadowRoot.querySelectorAll('button[data-action="confirm-enroll"]').length, 0);
  card.remove();
});

test('readonly host exposes handoffs instead of unusable mutation buttons', async () => {
  const card = await cardWith(normal);
  card.host.operations = ['status', 'view', 'doctor', 'leader', 'ping'];
  await card.show('join');
  assert.match(card.shadowRoot.querySelector('#body').textContent, /Home is read-only/);
  assert.equal([...card.shadowRoot.querySelectorAll('button')].some(button => /^Re-enroll/.test(button.textContent)), false);
  card.remove();
});
test('unknown activity and stale presence do not become active or idle', async () => {
  const card = await cardWith(normal);
  card.views.machines = { sources: { presence: source({ local: { mesh_ip: '100.64.0.2', timestamp: new Date().toISOString(), user_active: false, idle_seconds: null }, peers: [] }) } };
  assert.match(card.presenceFor(status.nodes[0]), /Activity unknown/);
  card.views.machines.sources.presence.data.local.timestamp = '2000-01-01T00:00:00Z';
  assert.match(card.presenceFor(status.nodes[0]), /stale/);
  card.remove();
});
test('unlock failures preserve the error rather than pretending this is first run', async () => {
  const card = await cardWith(async (operation, args) => operation === 'status' ? { ...status, configured: false, control: { verified: false, reason: 'Store unlock failed' } } : normal(operation, args));
  assert.match(card.shadowRoot.querySelector('#errors').textContent, /Store unlock failed/);
  assert.doesNotMatch(card.shadowRoot.querySelector('#body').textContent, /Provision|server init/);
  card.remove();
});
test('matrix filters preserve unknowns and only match confirmed capability cells', async () => {
  const card = await cardWith(normal);
  await card.show('placement');
  const checkbox = card.shadowRoot.querySelector('input[aria-label="Require runtime:node"]');
  checkbox.focus();
  checkbox.checked = true;
  checkbox.dispatchEvent(new dom.window.Event('change'));
  const rows = card.shadowRoot.querySelector('table tbody').textContent;
  assert.match(rows, /desktop/);
  assert.doesNotMatch(rows, /phone/);
  assert.equal(card.shadowRoot.activeElement.getAttribute('aria-label'), 'Require runtime:node');
  card.remove();
});
test('integration matrix renders the owner manifest and actual source evidence separately', async () => {
  const card = await cardWith(normal);
  await card.show('placement');
  const matrix = card.shadowRoot.querySelector('[aria-label="Plugin integration capability matrix"]');
  assert.match(matrix.textContent, /Authentication verified/);
  assert.equal(matrix.querySelectorAll('tbody tr').length, meshDeclaration.integrations.length);
  assert.equal(card.shadowRoot.querySelector('[aria-label="Declared mesh primitives"]').querySelectorAll('tbody tr').length, meshDeclaration.provides.length);
  assert.match(matrix.textContent, /Not checked/);
  card.remove();
});
test('writable host requires a target-naming confirmation before re-enrollment', async () => {
  const calls = [];
  const card = await cardWith(async (operation, args) => { calls.push(operation); return normal(operation, args); });
  card.host.operations = ['enroll'];
  await card.show('join');
  [...card.shadowRoot.querySelectorAll('button')].find(button => button.textContent === 'Re-enroll local').click();
  assert.equal(calls.includes('enroll'), false);
  assert.match(card.shadowRoot.querySelector('[data-action="confirm-enroll"]').textContent, /local/);
  [...card.shadowRoot.querySelectorAll('button')].find(button => button.textContent === 'Cancel').click();
  assert.equal(card.shadowRoot.querySelector('[data-action="confirm-enroll"]'), null);
  assert.equal(calls.includes('enroll'), false);
  card.remove();
});
