import { after } from 'next/server';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';
import { SiteAuditWorker } from '@/server/siteAudit/SiteAuditWorker';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

/** The crawl keeps running after the response, up to the platform's limit (13 minutes here). */
export const maxDuration = 800;

/** Starts a site audit now; the page follows its progress as the crawl runs in the background. */
export const POST = new ApiRoute({
  name: 'siteAudits.start',
  auth: 'user',
  rateLimit: { limit: 6, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const audit = await new SiteAuditService(supabase).start(clientId);
  after(() => new SiteAuditWorker(createJobSupabase(), audit).run());
  log.info('Site audit started', { clientId, auditId: audit.auditId });
  return { auditId: audit.auditId };
});
