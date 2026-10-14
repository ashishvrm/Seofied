import 'server-only';
import { z } from 'zod';
import { storedAuditSettingsSchema } from '@/domain/siteAudit/auditSettings';
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { ClaimedAudit } from './SiteAuditWorker';

const claimSchema = z.object({ audit_id: z.uuid(), worker_token: z.string().regex(/^[0-9a-f]{64}$/), settings: storedAuditSettingsSchema });

/** Errors the database raises when starting audits, as messages people can act on. */
const START_ERRORS: Record<string, () => Error> = {
  '42501': () => new ForbiddenError('You can view this client but not run audits for it.'),
  P0002: () => new NotFoundError('Set up the site audit first: add the address to crawl in Settings.'),
  '55P03': () => new ConflictError('An audit is already running for this client.'),
};

/** Starts and stops site audits; the crawl itself runs in SiteAuditWorker. */
export class SiteAuditService {
  constructor(private readonly supabase: ServerSupabase) {}

  /** Opens an audit as the signed-in editor and returns what the worker needs. */
  async start(clientId: string): Promise<ClaimedAudit> {
    const { data, error } = await this.supabase.rpc('start_site_audit', { p_client_id: clientId });
    if (error) throw START_ERRORS[error.code]?.() ?? new UpstreamError('We couldn’t start the audit.', error);
    return SiteAuditService.toClaim(data?.[0]);
  }

  async cancel(auditId: string): Promise<void> {
    const { error } = await this.supabase.rpc('cancel_site_audit', { p_audit_id: auditId });
    if (error) throw error.code === '42501' ? new ForbiddenError('You can’t stop this audit.') : new UpstreamError('We couldn’t stop the audit.', error);
  }

  /** For the scheduler: the next audit that's due, or null when none are. */
  async claimScheduled(cronSecret: string): Promise<ClaimedAudit | null> {
    const { data, error } = await this.supabase.rpc('claim_scheduled_site_audit', { p_job_secret: cronSecret });
    if (error)
      throw error.code === '42501'
        ? new UnauthorizedError('The job secret was rejected.')
        : new UpstreamError('We couldn’t check for scheduled audits.', error);
    return data?.length ? SiteAuditService.toClaim(data[0]) : null;
  }

  /** Swaps a claimed site_audit job for the audit's credentials; null when the audit was stopped first. */
  async handOffToWorker(jobSecret: string, jobId: string, workerId: string): Promise<ClaimedAudit | null> {
    const { data, error } = await this.supabase.rpc('job_site_audit_handoff', { p_job_secret: jobSecret, p_job_id: jobId, p_worker: workerId });
    if (error)
      throw error.code === '42501'
        ? new UnauthorizedError('This audit job is not ours to run.')
        : new UpstreamError('Handing the audit to the worker failed.', error);
    return data?.length ? SiteAuditService.toClaim(data[0]) : null;
  }

  /** Puts an audit an editor just started on the worker queue (when jobs run on the worker service). */
  async queueOnWorker(auditId: string): Promise<void> {
    const { error } = await this.supabase.rpc('queue_site_audit_run', { p_audit_id: auditId });
    if (error) throw new UpstreamError('We couldn’t queue the audit.', error);
  }

  /** For the worker's scheduler: opens the next due scheduled audit and queues it; false when none are due. */
  async queueNextScheduled(jobSecret: string): Promise<boolean> {
    const { data, error } = await this.supabase.rpc('job_queue_scheduled_site_audit', { p_job_secret: jobSecret });
    if (error)
      throw error.code === '42501'
        ? new UnauthorizedError('The job secret was rejected.')
        : new UpstreamError('We couldn’t check for scheduled audits.', error);
    return data !== null;
  }

  private static toClaim(row: unknown): ClaimedAudit {
    const parsed = claimSchema.safeParse(row);
    if (!parsed.success) throw new UpstreamError('The audit started but its details couldn’t be read.', parsed.error);
    return { auditId: parsed.data.audit_id, workerToken: parsed.data.worker_token, settings: parsed.data.settings };
  }
}
