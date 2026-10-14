import 'server-only';
import { z } from 'zod';
import type { PageRenderer } from '@/server/siteAudit/ChromiumPageRenderer';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';
import { SiteAuditWorker } from '@/server/siteAudit/SiteAuditWorker';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { NonRetryableJobError, type JobContext, type JobHandler } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';

/** On the worker there's no request time limit: large sites get hours, not ten minutes. */
export const WORKER_CRAWL_BUDGET_MS = 3 * 60 * 60_000;

const payloadSchema = z.object({ auditId: z.uuid() });

/** Runs a queued site audit: takes over the audit's credentials, then crawls, checks and saves it. */
export class SiteAuditJobHandler implements JobHandler {
  readonly kind = 'site_audit';
  readonly leaseSeconds = 300;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    private readonly workerId: string,
    private readonly renderer: PageRenderer | undefined = undefined,
    private readonly crawlBudgetMs = WORKER_CRAWL_BUDGET_MS,
  ) {}

  async run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown>> {
    const payload = payloadSchema.safeParse(job.payload);
    if (!payload.success) throw new NonRetryableJobError('The audit job has no valid audit id.');
    const audit = await new SiteAuditService(this.supabase).handOffToWorker(this.jobSecret, job.id, this.workerId);
    if (!audit) return { auditId: payload.data.auditId, skipped: 'The audit was stopped before the worker started it.' };
    await new SiteAuditWorker(this.supabase, audit, {
      crawlBudgetMs: this.crawlBudgetMs,
      renderer: this.renderer,
      signal: context.signal,
      onProgress: (crawled, discovered, message) => context.reportProgress({ crawled, discovered, message }),
    }).run();
    return { auditId: audit.auditId };
  }
}
