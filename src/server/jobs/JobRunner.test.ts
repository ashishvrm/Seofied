import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import { NonRetryableJobError, type JobContext, type JobHandler } from './JobHandler';
import type { ClaimedJob } from './JobQueue';
import { JobRunner } from './JobRunner';

const silentLog = (): Logger => {
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn(), fatal: vi.fn(), child: () => log } as unknown as Logger;
  return log;
};

const job = (id: string, kind = 'test'): ClaimedJob => ({ id, kind, workspaceId: 'w', clientId: null, payload: {}, attempt: 1, maxAttempts: 3 });

/** An in-memory queue that hands out the given jobs once and records what happened to them. */
class FakeQueue {
  readonly workerId = 'worker-1';
  readonly completed = new Map<string, Record<string, unknown> | undefined>();
  readonly failed: { id: string; message: string; retryable: boolean }[] = [];
  readonly heartbeats: { id: string; progress?: Record<string, unknown> }[] = [];
  readonly claimLimits: number[] = [];
  owned = true;
  claimError: Error | null = null;
  constructor(private pending: ClaimedJob[]) {}
  async claim(_kinds: readonly string[], limit: number) {
    this.claimLimits.push(limit);
    if (this.claimError) throw this.claimError;
    return this.pending.splice(0, limit);
  }
  async heartbeat(id: string, _lease: number, progress?: Record<string, unknown>) {
    this.heartbeats.push({ id, progress });
    return this.owned;
  }
  async complete(id: string, result?: Record<string, unknown>) {
    this.completed.set(id, result);
    return true;
  }
  async fail(id: string, message: string, retryable: boolean) {
    this.failed.push({ id, message, retryable });
    return retryable ? ('queued' as const) : ('failed' as const);
  }
}

const handler = (run: (job: ClaimedJob, context: JobContext) => Promise<Record<string, unknown> | void>, leaseSeconds = 30): JobHandler => ({
  kind: 'test',
  leaseSeconds,
  run,
});

const fast = { concurrency: 2, idlePollMs: 5, maxIdlePollMs: 10, shutdownGraceMs: 50 };
let runner: JobRunner | null = null;

afterEach(async () => {
  await runner?.stop();
  runner = null;
  vi.useRealTimers();
});

const until = async (condition: () => boolean, timeoutMs = 2_000) => {
  const startedAt = Date.now();
  while (!condition()) {
    if (Date.now() - startedAt > timeoutMs) throw new Error('Timed out waiting');
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
};

describe('JobRunner', () => {
  it('runs claimed jobs and records their results', async () => {
    const queue = new FakeQueue([job('a'), job('b')]);
    runner = new JobRunner(queue, [handler(async (claimed) => ({ done: claimed.id }))], silentLog(), fast);
    runner.start();
    await until(() => queue.completed.size === 2);
    expect(queue.completed.get('a')).toEqual({ done: 'a' });
    expect(queue.failed).toEqual([]);
  });

  it('never runs more jobs at once than its concurrency', async () => {
    const queue = new FakeQueue([job('a'), job('b'), job('c'), job('d')]);
    let active = 0;
    let peak = 0;
    runner = new JobRunner(
      queue,
      [
        handler(async () => {
          active += 1;
          peak = Math.max(peak, active);
          await new Promise((resolve) => setTimeout(resolve, 20));
          active -= 1;
        }),
      ],
      silentLog(),
      fast,
    );
    runner.start();
    await until(() => queue.completed.size === 4);
    expect(peak).toBe(2);
    expect(Math.max(...queue.claimLimits)).toBeLessThanOrEqual(2);
  });

  it('retries ordinary failures and fails non-retryable ones for good', async () => {
    const queue = new FakeQueue([job('flaky'), job('broken')]);
    runner = new JobRunner(
      queue,
      [
        handler(async (claimed) => {
          if (claimed.id === 'flaky') throw new Error('timeout');
          throw new NonRetryableJobError('bad input');
        }),
      ],
      silentLog(),
      fast,
    );
    runner.start();
    await until(() => queue.failed.length === 2);
    expect(queue.failed).toEqual(
      expect.arrayContaining([
        { id: 'flaky', message: 'timeout', retryable: true },
        { id: 'broken', message: 'bad input', retryable: false },
      ]),
    );
  });

  it('fails jobs of a kind it has no handler for', async () => {
    const queue = new FakeQueue([job('x', 'mystery')]);
    runner = new JobRunner(queue, [handler(async () => undefined)], silentLog(), fast);
    runner.start();
    await until(() => queue.failed.length === 1);
    expect(queue.failed[0]).toMatchObject({ id: 'x', retryable: false });
  });

  it('heartbeats with the latest progress, and stops a job it no longer owns without completing it', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const queue = new FakeQueue([job('long')]);
    let sawAbort = false;
    runner = new JobRunner(
      queue,
      [
        handler(async (_claimed, context) => {
          context.reportProgress({ pages: 5 });
          await new Promise<void>((_resolve, reject) =>
            context.signal.addEventListener('abort', () => {
              sawAbort = true;
              reject(context.signal.reason);
            }),
          );
        }, 3),
      ],
      silentLog(),
      fast,
    );
    runner.start();
    await until(() => runner!.activeJobCount === 1);
    vi.advanceTimersByTime(1_000);
    await until(() => queue.heartbeats.length === 1);
    expect(queue.heartbeats[0]).toEqual({ id: 'long', progress: { pages: 5 } });
    queue.owned = false;
    vi.advanceTimersByTime(1_000);
    await until(() => sawAbort && runner!.activeJobCount === 0);
    expect(queue.completed.size).toBe(0);
    expect(queue.failed).toEqual([]);
  });

  it('keeps polling when claiming fails', async () => {
    const queue = new FakeQueue([job('a')]);
    queue.claimError = new Error('database down');
    runner = new JobRunner(queue, [handler(async () => undefined)], silentLog(), fast);
    runner.start();
    await until(() => queue.claimLimits.length >= 2);
    queue.claimError = null;
    await until(() => queue.completed.size === 1);
  });

  it('on shutdown, gives running jobs a grace period, then stops them and hands them back', async () => {
    const queue = new FakeQueue([job('slow')]);
    runner = new JobRunner(
      queue,
      [handler((_claimed, context) => new Promise((_resolve, reject) => context.signal.addEventListener('abort', () => reject(new Error('interrupted')))))],
      silentLog(),
      fast,
    );
    runner.start();
    await until(() => runner!.activeJobCount === 1);
    await runner.stop();
    expect(queue.failed).toEqual([{ id: 'slow', message: 'The worker shut down before the job finished.', retryable: true }]);
    expect(runner.activeJobCount).toBe(0);
  });
});
