import { z } from 'zod';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';

/** Stops a running audit; the worker notices on its next progress report and ends. */
export const POST = new ApiRoute({
  name: 'siteAudits.cancel',
  auth: 'user',
}).handle<{ clientId: string; auditId: string }>(async ({ params, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const auditId = z.uuid().safeParse(params.auditId);
  if (!auditId.success) throw new NotFoundError('That audit doesn’t exist.');
  await new SiteAuditService(supabase).cancel(auditId.data);
  log.info('Site audit cancelled', { clientId, auditId: auditId.data });
  return { cancelled: true };
});
