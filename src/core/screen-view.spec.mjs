import { describe, it, expect } from 'vitest';
import { readMeshView, parseCliObject, meshDeclarations } from './screen-view.mjs';
describe('read-only mesh screen sources', () => {
  it('independent errors do not erase successful source observations', async () => {
    const calls = [];
    const view = await readMeshView('flows', { readSource: async (args) => {
      calls.push(args);
      if (args[0] === 'plugin') throw new Error('Peer unavailable');
      return { items: [] };
    } });
    expect(view.sources.plugins.ok).toBe(false);
    expect(view.sources.plugins.error).toBe('Peer unavailable');
    expect(view.sources.agents.ok).toBe(true);
    expect(calls.every(args => !args.includes('--apply') && !args.includes('--force'))).toBe(true);
  });
  it('refuses unknown screens before executing any source', async () => {
    let called = false;
    await expect(readMeshView('exec', { readSource: async () => { called = true; } })).rejects.toThrow('Unknown mesh screen');
    expect(called).toBe(false);
  });
  it('retains every JSONL ledger entry rather than silently taking only the first', () => {
    expect(parseCliObject('Ledger output\n{"status":"accepted"}\n{"status":"failed"}')).toEqual([{ status: 'accepted' }, { status: 'failed' }]);
  });
  it('exposes declared integration evidence without manufacturing readiness', async () => {
    const view = await readMeshView('placement', { readSource: async () => [] });
    expect(view.declarations).toEqual(meshDeclarations());
    expect(view.declarations.integrations.find(row => row.id === 'auth').evidence).toBe('control.verified');
    expect(view.declarations.unavailable).toContain('tunnel-inventory');
    expect(JSON.stringify(view.declarations)).not.toContain('healthy');
  });
});
