import { z } from 'zod';
import { reportSummaryRequestSchema } from '@/domain/reports/reportSummary';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { WritingClientStore } from '@/server/content/WritingClientStore';
import { NotFoundError, UpstreamError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { ReportWritingService } from '@/server/reports/ReportWritingService';

export const maxDuration = 90;

/** Writes the report's summary and next-period plan from its data, and saves them on the report. */
export const POST = new ApiRoute({
  name: 'reports.summary',
  auth: 'user',
  body: reportSummaryRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string; reportId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const reportId = z.uuid().safeParse(params.reportId);
  if (!reportId.success) throw new NotFoundError('That report doesn’t exist.');
  const client = await new WritingClientStore(supabase).loadForEditing(clientId);
  const summary = await new ReportWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'narratives')).writeSummary(
    client,
    body.style,
    body.data,
  );
  const { error, count } = await supabase
    .from('reports')
    .update({ narrative: summary.summary, next_steps: summary.nextSteps }, { count: 'exact' })
    .eq('id', reportId.data)
    .eq('client_id', clientId);
  if (error) throw new UpstreamError('We couldn’t save the summary.', error);
  if (!count) throw new NotFoundError('That report doesn’t exist.');
  log.info('Report summary written', { clientId, reportId: reportId.data, style: body.style });
  return summary;
});
