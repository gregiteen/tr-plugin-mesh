import { describe, expect, it, vi } from 'vitest';
import { backgroundsItself, readMeshJob } from './mesh.mjs';

// Detaching by hand through `exec` (nohup, a trailing &, setsid) left every
// caller to invent its own log, exit status and polling. A job is now the only
// way to detach, so exec must recognise every hand-made form and nothing else.
describe('backgroundsItself', () => {
  it.each([
    'nohup make release &',
    '(nohup node job.mjs > log 2>&1 &)',
    'setsid sh -c "make" > /dev/null',
    'make & echo started',
    'make &',
    'sleep 100 & disown',
    'screen -dmS build make',
    'tmux new -d -s build make',
    'tmux new-session -s build -d make',
  ])('refuses %s', (command) => {
    expect(backgroundsItself(command)).toBe(true);
  });

  it.each([
    'make && make test',
    'make || echo failed',
    'make > log 2>&1',
    'make &> log',
    'make >&2',
    'cat <&3',
    "curl 'https://example.test/?a=1&b=2'",
    'echo "build & test"',
    'echo "nohup and setsid are only words here"',
    'uptime',
  ])('allows %s', (command) => {
    expect(backgroundsItself(command)).toBe(false);
  });
});

describe('readMeshJob', () => {
  const answers = (...outputs) => {
    const exec = vi.fn();
    for (const stdout of outputs) exec.mockResolvedValueOnce({ success: true, exitCode: 0, stdout });
    return exec;
  };

  it('reports a running job with its log tail', async () => {
    const exec = answers('state=running\n---\nstep 1\nstep 2');
    const job = await readMeshJob('build-box', '20261129174500-1a2b3c4d', { exec });
    expect(job).toMatchObject({ state: 'running', exit_code: null, log_tail: 'step 1\nstep 2', removed: false });
  });

  it('waits until the job writes its own exit code', async () => {
    const exec = answers('state=running\n---\n', 'state=running\n---\n', 'state=done exit=3\n---\nfailed');
    const job = await readMeshJob('build-box', 'abc-1', { exec, waitSeconds: 60, pollMs: 1 });
    expect(exec).toHaveBeenCalledTimes(3);
    expect(job).toMatchObject({ state: 'done', exit_code: 3, log_tail: 'failed' });
  });

  it('stops waiting at the deadline and says the job still runs', async () => {
    const exec = vi.fn().mockResolvedValue({ success: true, exitCode: 0, stdout: 'state=running\n---\n' });
    const job = await readMeshJob('build-box', 'abc-1', { exec, waitSeconds: 0, pollMs: 1 });
    expect(exec).toHaveBeenCalledTimes(1);
    expect(job.state).toBe('running');
  });

  it('removes a finished job only when asked', async () => {
    const exec = answers('state=done exit=0\n---\nok', '');
    const job = await readMeshJob('build-box', 'abc-1', { exec, remove: true });
    expect(exec).toHaveBeenCalledTimes(2);
    expect(exec.mock.calls[1][1]).toMatch(/^rm -f /);
    expect(job.removed).toBe(true);
  });

  it('never removes a job that is still running', async () => {
    const exec = answers('state=running\n---\n');
    const job = await readMeshJob('build-box', 'abc-1', { exec, remove: true });
    expect(exec).toHaveBeenCalledTimes(1);
    expect(job.removed).toBe(false);
  });

  it('reports an unknown job as an error', async () => {
    const exec = answers('state=missing');
    await expect(readMeshJob('build-box', 'abc-1', { exec })).rejects.toThrow('No job "abc-1" on "build-box".');
  });

  it('refuses an id that could carry shell syntax, before reaching the node', async () => {
    const exec = vi.fn();
    await expect(readMeshJob('build-box', 'x; rm -rf ~', { exec })).rejects.toThrow('letters, digits and hyphens');
    expect(exec).not.toHaveBeenCalled();
  });
});
