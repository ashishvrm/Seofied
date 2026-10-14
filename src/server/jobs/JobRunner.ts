import 'server-only';
import type { Logger } from '@/server/logging';
import { NonRetryableJobError, type JobHandler } from './JobHandler';
import type { ClaimedJob, JobQueue } from './JobQueue';

export type JobRunnerOptions = {
  /** Jobs this process runs at once. */
  concurrency: number;
  /** First wait when the queue is empty; doubles while it stays empty. */
  idlePollMs?: number;
  /** Longest wait between polls of an empty queue. */
  maxIdlePollMs?: number;
  /** On shutdown, how long running jobs may finish before they're stopped and handed back. */
  shutdownGraceMs?: number;
};

/** Consecutive failed heartbeats after which the lease is assumed lost and the job stops. */
const MAX_MISSED_HEARTBEATS = 3;

type QueuePort = Pick<JobQueue, 'claim' | 'heartbeat' | 'complete' | 'fail' | 'workerId'>;

type RunningJob = { job: ClaimedJob; controller: AbortController; done: Promise<void> };

/**
 * Pulls jobs from the queue and runs them with their handlers, up to `concurrency` at once. While a
 * job runs its lease is renewed; if the database says the job is no longer ours (cancelled, or the
 * lease lapsed and another worker took it) the job is told to stop. Failures retry with backoff
 * unless the handler says a retry can't help. stop() drains: no new claims, running jobs get a
 * grace period, then they're stopped and handed back to the queue for another worker.
 */
export class JobRunner {
  private readonly handlers: Map<string, JobHandler>;
  private readonly running = new Map<string, RunningJob>();
  private isRunning = false;
  private wake: (() => void) | null = null;
  private loop: Promise<void> | null = null;
  private readonly idlePollMs: number;
  private readonly maxIdlePollMs: number;
  private readonly shutdownGraceMs: number;

  constructor(
    private readonly queue: QueuePort,
    handlers: readonly JobHandler[],
    private readonly log: Logger,
    private readonly options: JobRunnerOptions,
  ) {
    this.handlers = new Map(handlers.map((handler) => [handler.kind, handler]));
    this.idlePollMs = options.idlePollMs ?? 1_000;
    this.maxIdlePollMs = options.maxIdlePollMs ?? 15_000;
    this.shutdownGraceMs = options.shutdownGraceMs ?? 25_000;
  }

  get activeJobCount(): number {
    return this.running.size;
  }

  get kinds(): string[] {
    return [...this.handlers.keys()];
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.log.info('Job runner started', { worker: this.queue.workerId, kinds: this.kinds, concurrency: this.options.concurrency });
    this.loop = this.pollLoop();
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    this.isRunning = false;
    this.wake?.();
    await this.loop;
    const finished = Promise.all([...this.running.values()].map((entry) => entry.done));
    const timedOut = await Promise.race([finished.then(() => false), delay(this.shutdownGraceMs).then(() => true)]);
    if (timedOut) {
      this.log.warn('Stopping jobs still running at shutdown', { jobs: [...this.running.keys()] });
      for (const entry of this.running.values()) entry.controller.abort(new ShutdownSignal());
      await finished;
    }
    this.log.info('Job runner stopped', { worker: this.queue.workerId });
  }

  private async pollLoop(): Promise<void> {
    let idleWait = this.idlePollMs;
    while (this.isRunning) {
      const free = this.options.concurrency - this.running.size;
      let claimed: ClaimedJob[] = [];
      if (free > 0) {
        try {
          claimed = await this.queue.claim(this.kinds, free, this.longestLease());
        } catch (error) {
          this.log.error('Claiming jobs failed', error);
        }
      }
      for (const job of claimed) this.launch(job);
      if (claimed.length) {
        idleWait = this.idlePollMs;
        continue;
      }
      await this.sleep(idleWait);
      idleWait = Math.min(idleWait * 2, this.maxIdlePollMs);
    }
  }

  private launch(job: ClaimedJob): void {
    const controller = new AbortController();
    const done = this.execute(job, controller).finally(() => {
      this.running.delete(job.id);
      this.wake?.();
    });
    this.running.set(job.id, { job, controller, done });
  }

  private async execute(job: ClaimedJob, controller: AbortController): Promise<void> {
    const handler = this.handlers.get(job.kind);
    const log = this.log.child(`job.${job.kind}`);
    if (!handler) {
      await this.safely(() => this.queue.fail(job.id, `No handler for jobs of kind "${job.kind}".`, false), log);
      return;
    }
    const startedAt = Date.now();
    let progress: Record<string, unknown> | undefined;
    let missedHeartbeats = 0;
    const heartbeat = setInterval(
      () => {
        void this.queue
          .heartbeat(job.id, handler.leaseSeconds, progress)
          .then((stillOurs) => {
            missedHeartbeats = 0;
            if (!stillOurs) controller.abort(new LostJobSignal());
          })
          .catch((error: unknown) => {
            missedHeartbeats += 1;
            log.warn('A job heartbeat failed', { jobId: job.id, missedHeartbeats, reason: error instanceof Error ? error.message : 'unknown' });
            if (missedHeartbeats >= MAX_MISSED_HEARTBEATS) controller.abort(new LostJobSignal());
          });
      },
      Math.max(1_000, (handler.leaseSeconds * 1000) / 3),
    );

    log.info('Job started', { jobId: job.id, attempt: job.attempt, maxAttempts: job.maxAttempts, clientId: job.clientId });
    try {
      const result = await handler.run(job, { log, signal: controller.signal, reportProgress: (next) => (progress = next) });
      if (controller.signal.reason instanceof LostJobSignal) {
        log.warn('Job finished after it stopped being ours; result discarded', { jobId: job.id });
        return;
      }
      await this.safely(() => this.queue.complete(job.id, result ?? undefined), log);
      log.info('Job succeeded', { jobId: job.id, durationMs: Date.now() - startedAt });
    } catch (error) {
      const reason: unknown = controller.signal.reason;
      if (reason instanceof LostJobSignal) {
        log.warn('Job stopped: it was cancelled or taken over', { jobId: job.id });
        return;
      }
      const retryable = !(error instanceof NonRetryableJobError);
      const message = reason instanceof ShutdownSignal ? 'The worker shut down before the job finished.' : errorMessage(error);
      const outcome = await this.safely(() => this.queue.fail(job.id, message, retryable), log);
      log.error('Job failed', error, { jobId: job.id, attempt: job.attempt, outcome: outcome ?? 'unrecorded', durationMs: Date.now() - startedAt });
    } finally {
      clearInterval(heartbeat);
    }
  }

  private longestLease(): number {
    return Math.max(...[...this.handlers.values()].map((handler) => handler.leaseSeconds));
  }

  private sleep(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(done, milliseconds);
      function done() {
        clearTimeout(timer);
        resolve();
      }
      this.wake = done;
    });
  }

  /** Queue calls after a job ran must not crash the runner; the lease simply lapses and the job is retried. */
  private async safely<T>(call: () => Promise<T>, log: Logger): Promise<T | null> {
    try {
      return await call();
    } catch (error) {
      log.error('Updating a job in the queue failed', error);
      return null;
    }
  }
}

/** Why a job's signal was aborted. */
export class LostJobSignal extends Error {
  constructor() {
    super('This worker no longer owns the job.');
    this.name = 'LostJobSignal';
  }
}

export class ShutdownSignal extends Error {
  constructor() {
    super('The worker is shutting down.');
    this.name = 'ShutdownSignal';
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
