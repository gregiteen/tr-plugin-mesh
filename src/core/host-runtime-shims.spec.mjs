import { describe, expect, it, vi } from 'vitest';

describe('host-runtime adapters', () => {
  it('does not read host namespace bindings during circular startup imports', async () => {
    let initialized = false;
    const values = {
      brainDir: '/fixture/brain',
      globalBrainDir: '/fixture/global',
      port: 3210,
    };
    const hostNamespace = new Proxy(Object.create(null), {
      get(_target, key) {
        if (key === 'then') return undefined;
        if (!initialized) throw new ReferenceError(`Cannot access ${String(key)} before initialization`);
        return values[key];
      },
    });
    vi.doMock('../host-runtime.mjs', () => ({
      importHostModule: vi.fn(async () => hostNamespace),
    }));

    const [config, ...shims] = await Promise.all([
      import('./config.mjs'),
      import('../server/auth.mjs'),
      import('./plugin-distribution.mjs'),
      import('../cli/agent-dir.mjs'),
      import('../server/routes/_shared.mjs'),
      import('./throttled-fetch.mjs'),
      import('./logger.mjs'),
      import('./vfs-documents.mjs'),
      import('./ssss-operation-service.mjs'),
      import('./meta-harness.mjs'),
      import('./frontmatter.mjs'),
      import('./ssss-kernel-bridge.mjs'),
      import('./credentials.mjs'),
      import('./mesh-auth.mjs'),
      import('./headscale-client.mjs'),
      import('../../cli.mjs'),
    ]);

    expect(shims).toHaveLength(15);
    const credentials = [
      'googleApiKey', 'openAiApiKey', 'openRouterApiKey', 'braveApiKey', 'braveSearchApiKey',
      'exaApiKey', 'githubToken', 'serperApiKey', 'tavilyApiKey', 'totalRecallToken', 'trPat',
    ];
    for (const key of credentials) {
      expect(key in config.default).toBe(false);
      expect(config.default[key]).toBeUndefined();
    }
    expect(Object.keys(config.default).sort()).toEqual(['brainDir', 'globalBrainDir', 'port']);

    initialized = true;
    expect(config.default).toMatchObject({
      brainDir: '/fixture/brain',
      globalBrainDir: '/fixture/global',
      port: 3210,
    });

    const ownerCli = shims.at(-1);
    const output = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await ownerCli.run(['node', 'total-recall', 'mesh', '--help']);
      expect(output).toHaveBeenCalledWith(expect.stringContaining('Usage: total-recall mesh'));
    } finally {
      output.mockRestore();
    }
  });
});
