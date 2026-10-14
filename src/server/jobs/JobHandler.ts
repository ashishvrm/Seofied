import 'server-only';
import type { Logger } from '@/server/logging';
import type { ClaimedJob } from './JobQueue';

export type JobContext = {
  log: Logger;
  /** Aborted when the job is cancelled, taken over by another worker, or the worker shuts down. */
  signal: AbortSignal;
  /** Records progress shown to people (small JSON); the lease is extended automatically. */
  reportProgress: (progress: Record<string, unknown>) => void;
};

/** Runs one kind of background job. Throw NonRetryableJobError for failures a retry can't fix. */
export interface JobHandler {
  readonly kind: string;
  /** How long a claim lasts without a heartbeat; heartbeats run at a third of this. */
  readonly leaseSeconds: number;
  run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown> | void>;
}

/** A failure retrying won't fix (bad input, missing setup): the job fails straight away. */
export class NonRetryableJobError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'NonRetryableJobError';
  }
}
