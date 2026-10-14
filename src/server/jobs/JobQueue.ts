import 'server-only';
import { z } from 'zod';
import type { Json } from '@/lib/supabase/database.types';
import { UnauthorizedError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const claimedJobSchema = z.object({
  id: z.uuid(),
  kind: z.string(),
  workspace_id: z.uuid(),
  client_id: z.uuid().nullable(),
  payload: z.record(z.string(), z.unknown()),
  attempts: z.number().int(),
  max_attempts: z.number().int(),
});

export type ClaimedJob = {
  id: string;
  kind: string;
  workspaceId: string;
  clientId: string | null;
  payload: Record<string, unknown>;
  /** This run's attempt number, starting at 1. */
  attempt: number;
  maxAttempts: number;
};

export type JobFailureOutcome = 'queued' | 'failed' | null;

/**
 * The worker's side of the background_jobs queue. Every call presents the job secret; the database
 * checks it (and that this worker still owns the job) before changing anything.
 */
export class JobQueue {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    readonly workerId: string,
  ) {}

  async claim(kinds: readonly string[], limit: number, leaseSeconds: number): Promise<ClaimedJob[]> {
    const { data, error } = await this.supabase.rpc('job_claim', {
      p_job_secret: this.jobSecret,
      p_kinds: [...kinds],
      p_worker: this.workerId,
      p_limit: limit,
      p_lease_seconds: leaseSeconds,
    });
    if (error) throw error.code === '42501' ? new UnauthorizedError('The job secret was rejected.') : new UpstreamError('Claiming jobs failed.', error);
    return z
      .array(claimedJobSchema)
      .parse(data ?? [])
      .map((row) => ({
        id: row.id,
        kind: row.kind,
        workspaceId: row.workspace_id,
        clientId: row.client_id,
        payload: row.payload,
        attempt: row.attempts,
        maxAttempts: row.max_attempts,
      }));
  }

  /** Extends the lease; false means this worker no longer owns the job and must stop. */
  async heartbeat(jobId: string, leaseSeconds: number, progress?: Record<string, unknown>): Promise<boolean> {
    const { data, error } = await this.supabase.rpc('job_heartbeat', {
      p_job_secret: this.jobSecret,
      p_job_id: jobId,
      p_worker: this.workerId,
      p_lease_seconds: leaseSeconds,
      p_progress: (progress ?? null) as Json,
    });
    if (error) throw new UpstreamError('A job heartbeat failed.', error);
    return data === true;
  }

  async complete(jobId: string, result?: Record<string, unknown>): Promise<boolean> {
    const { data, error } = await this.supabase.rpc('job_complete', {
      p_job_secret: this.jobSecret,
      p_job_id: jobId,
      p_worker: this.workerId,
      p_result: (result ?? null) as Json,
    });
    if (error) throw new UpstreamError('Completing a job failed.', error);
    return data === true;
  }

  /** Records a failure; returns whether the job was queued for a retry, failed for good, or wasn't ours. */
  async fail(jobId: string, message: string, retryable: boolean): Promise<JobFailureOutcome> {
    const { data, error } = await this.supabase.rpc('job_fail', {
      p_job_secret: this.jobSecret,
      p_job_id: jobId,
      p_worker: this.workerId,
      p_error: message,
      p_retryable: retryable,
    });
    if (error) throw new UpstreamError('Recording a job failure failed.', error);
    return data === 'queued' || data === 'failed' ? data : null;
  }
}
