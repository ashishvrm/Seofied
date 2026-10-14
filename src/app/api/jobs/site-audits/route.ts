import { after } from 'next/server';
import { UnauthorizedError } from '@/server/http/ApiError';
import { ServerConfig } from '@/server/config/ServerConfig';
import { ApiRoute } from '@/server/http/ApiRoute';
import { verifiedCronSecret } from '@/server/jobs/cronSecret';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';
import { SiteAuditWorker } from '@/server/siteAudit/SiteAuditWorker';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

export const maxDuration = 800;

/**
 * Called by the scheduler (Vercel Cron, hourly) with `Authorization: Bearer $CRON_SECRET`. Runs the
 * next scheduled audit that's due; the database checks the secret again before handing one out.
 */
export const GET = new ApiRoute({
  name: 'jobs.siteAudits',
  auth: 'none',
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle(async ({ request, log }) => {
  const cronSecret = verifiedCronSecret(request.headers.get('authorization'));
  if (!cronSecret) throw new UnauthorizedError('Missing or wrong job secret.');
  // With the worker service, its own scheduler queues due audits; this route only runs them inline.
  if (ServerConfig.runsJobsOnWorker) return { started: null, runsOn: 'worker' };
  const audit = await new SiteAuditService(createJobSupabase()).claimScheduled(cronSecret);
  if (!audit) return { started: null };
  after(() => new SiteAuditWorker(createJobSupabase(), audit).run());
  log.info('Scheduled site audit started', { auditId: audit.auditId });
  return { started: audit.auditId };
});
