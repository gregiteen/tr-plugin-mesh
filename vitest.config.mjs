import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The host-integrated specs load Total Recall modules through TR_PACKAGE_ROOT. Default it to the
// pinned devDependency so `npm test` runs them from this repository alone; an explicit value wins.
const here = path.dirname(fileURLToPath(import.meta.url));
const hostRoot = process.env.TR_PACKAGE_ROOT || path.join(here, 'node_modules', 'total-recall-brain');

export default defineConfig({ test: { environment: 'node', setupFiles: ['./test-support/memory-root.mjs'], include: ['test/**/*.spec.mjs', 'src/**/*.spec.mjs'], fileParallelism: false, testTimeout: 20000, env: { TR_PACKAGE_ROOT: hostRoot, TR_SECRETS_NO_KEYCHAIN: '1', TR_ENV_FILE: '/nonexistent/total-recall-test/tr.env' } } });
