import test from 'node:test';
import assert from 'node:assert/strict';
import { importHostModule } from '../src/host-runtime.mjs';
test('host adapter requires explicit absolute root and rejects traversal without installed-host fallback', async () => {
  const saved = process.env.TR_PACKAGE_ROOT;
  try {
    delete process.env.TR_PACKAGE_ROOT;
    assert.throws(() => importHostModule('src/core/config.mjs'), /Explicit valid/);
    process.env.TR_PACKAGE_ROOT = '/fixture/missing-host';
    assert.throws(() => importHostModule('../config.mjs'), /Explicit valid/);
    await assert.rejects(importHostModule('src/core/config.mjs'), /Cannot find module/);
  } finally { if (saved === undefined) delete process.env.TR_PACKAGE_ROOT; else process.env.TR_PACKAGE_ROOT = saved; }
});
