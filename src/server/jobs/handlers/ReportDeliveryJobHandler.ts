import 'server-only';
import { z } from 'zod';
import { EmailRejectedError, type EmailSender } from '@/server/email/EmailSender';
import { ReportEmail } from '@/server/reports/ReportEmail';
import type { ReportPdfRendering } from '@/server/reports/ReportPdfRenderer';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { NonRetryableJobError, type JobContext, type JobHandler } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';

const LINK_VALID_DAYS = 30;

const detailsSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('queued'),
    deliveryId: z.uuid(),
    recipients: z.array(z.email()).min(1),
    format: z.enum(['pdf', 'live_link', 'slides']),
    reportTitle: z.string(),
    whiteLabel: z.boolean(),
    clientName: z.string(),
    agencyName: z.string(),
    shareToken: z.string().min(16),
  }),
  z.object({ status: z.enum(['sent', 'failed', 'skipped']) }),
]);

type Dependencies = { email: EmailSender; pdf: ReportPdfRendering; appUrl: string | null };

/** Sends one scheduled report: renders the PDF (for PDF schedules), emails it with a live link, records the outcome. */
export class ReportDeliveryJobHandler implements JobHandler {
  readonly kind = 'report_delivery';
  readonly leaseSeconds = 180;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    private readonly workerId: string,
    private readonly dependencies: Dependencies,
  ) {}

  async run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown>> {
    const { data, error } = await this.supabase.rpc('job_report_delivery_details', { p_job_secret: this.jobSecret, p_job_id: job.id, p_worker: this.workerId });
    if (error) throw new Error(`Reading the delivery failed: ${error.message}`);
    const details = detailsSchema.parse(data);
    if (details.status !== 'queued') return { skipped: `The delivery is already ${details.status}.` };

    const { appUrl } = this.dependencies;
    if (!appUrl) return this.giveUp(job, 'APP_URL isn’t configured on the worker, so the email can’t link to the report.');

    try {
      const email = new ReportEmail({
        reportTitle: details.reportTitle,
        clientName: details.clientName,
        agencyName: details.agencyName,
        whiteLabel: details.whiteLabel,
        reportUrl: `${appUrl}/r/${details.shareToken}`,
        hasPdf: details.format === 'pdf',
        linkValidDays: LINK_VALID_DAYS,
      });
      context.reportProgress({ step: details.format === 'pdf' ? 'Rendering the PDF' : 'Sending' });
      const pdf = details.format === 'pdf' ? await this.dependencies.pdf.render(details.shareToken, email.brand) : null;
      context.signal.throwIfAborted();
      context.reportProgress({ step: 'Sending' });
      const sent = await this.dependencies.email.send({
        to: details.recipients,
        subject: email.subject,
        html: email.html,
        text: email.text,
        attachments: pdf ? [{ filename: `${fileName(details.reportTitle)}.pdf`, content: pdf, contentType: 'application/pdf' }] : [],
        idempotencyKey: `report-delivery-${details.deliveryId}`,
      });
      await this.record(job, 'sent', this.dependencies.email.isLive ? '' : 'Written to the worker’s log folder (no email provider configured).', sent.id);
      context.log.info('Report delivered', { deliveryId: details.deliveryId, recipients: details.recipients.length, withPdf: Boolean(pdf) });
      return { deliveryId: details.deliveryId, messageId: sent.id };
    } catch (error) {
      if (error instanceof EmailRejectedError) return this.giveUp(job, error.message);
      if (job.attempt >= job.maxAttempts) await this.record(job, 'failed', error instanceof Error ? error.message : 'Sending failed.');
      throw error;
    }
  }

  private async giveUp(job: ClaimedJob, reason: string): Promise<never> {
    await this.record(job, 'failed', reason);
    throw new NonRetryableJobError(reason);
  }

  private async record(job: ClaimedJob, status: 'sent' | 'failed', detail: string, messageId?: string): Promise<void> {
    const { error } = await this.supabase.rpc('job_record_report_delivery', {
      p_job_secret: this.jobSecret,
      p_job_id: job.id,
      p_worker: this.workerId,
      p_status: status,
      p_detail: detail,
      p_provider_message_id: messageId,
    });
    if (error) throw new Error(`Recording the delivery failed: ${error.message}`);
  }
}

/** "October report — Halcyon" → "October-report-Halcyon". */
function fileName(title: string): string {
  return (
    title
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'report'
  );
}
