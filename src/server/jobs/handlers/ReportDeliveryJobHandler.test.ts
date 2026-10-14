import { describe, expect, it, vi } from 'vitest';
import { EmailRejectedError, type EmailSender } from '@/server/email/EmailSender';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { NonRetryableJobError } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';
import { ReportDeliveryJobHandler } from './ReportDeliveryJobHandler';

const DETAILS = {
  status: 'queued',
  deliveryId: '11111111-1111-4111-8111-111111111111',
  recipients: ['client@example.com'],
  format: 'pdf',
  reportTitle: 'October report',
  whiteLabel: false,
  clientName: 'Halcyon',
  agencyName: 'Northwind',
  shareToken: 'a'.repeat(48),
};

const job = (attempt = 1): ClaimedJob => ({ id: 'job-1', kind: 'report_delivery', workspaceId: 'w', clientId: 'c', payload: {}, attempt, maxAttempts: 4 });
const context = () => ({ log: { info: vi.fn() } as unknown as Logger, signal: new AbortController().signal, reportProgress: vi.fn() });

function setup(
  details: Record<string, unknown> = DETAILS,
  sendImpl: EmailSender['send'] = async () => ({ id: 'msg-1' }),
  appUrl: string | null = 'https://app.test',
) {
  const recorded: Record<string, unknown>[] = [];
  const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => {
    if (name === 'job_report_delivery_details') return { data: details, error: null };
    recorded.push(args);
    return { data: null, error: null };
  });
  const email = { isLive: true, send: vi.fn(sendImpl) };
  const pdf = { render: vi.fn(async () => Buffer.from('%PDF-1.7')), close: vi.fn() };
  const handler = new ReportDeliveryJobHandler({ rpc } as unknown as ServerSupabase, 'secret', 'worker-1', { email, pdf, appUrl });
  return { handler, email, pdf, recorded };
}

describe('ReportDeliveryJobHandler', () => {
  it('renders the PDF, emails it with the live link and records the send', async () => {
    const { handler, email, pdf, recorded } = setup();
    expect(await handler.run(job(), context())).toEqual({ deliveryId: DETAILS.deliveryId, messageId: 'msg-1' });
    expect(pdf.render).toHaveBeenCalledWith(DETAILS.shareToken, 'Northwind');
    const sent = email.send.mock.calls[0][0];
    expect(sent.to).toEqual(['client@example.com']);
    expect(sent.html).toContain(`https://app.test/r/${DETAILS.shareToken}`);
    expect(sent.attachments?.[0].filename).toBe('October-report.pdf');
    expect(sent.idempotencyKey).toBe(`report-delivery-${DETAILS.deliveryId}`);
    expect(recorded[0]).toMatchObject({ p_status: 'sent', p_provider_message_id: 'msg-1' });
  });

  it('sends live-link schedules without a PDF', async () => {
    const { handler, email, pdf } = setup({ ...DETAILS, format: 'live_link' });
    await handler.run(job(), context());
    expect(pdf.render).not.toHaveBeenCalled();
    expect(email.send.mock.calls[0][0].attachments).toEqual([]);
  });

  it('does nothing for a delivery already handled', async () => {
    const { handler, email } = setup({ status: 'sent' });
    expect(await handler.run(job(), context())).toMatchObject({ skipped: expect.any(String) });
    expect(email.send).not.toHaveBeenCalled();
  });

  it('fails for good when the email is rejected or the app address is missing', async () => {
    const rejected = setup(DETAILS, async () => {
      throw new EmailRejectedError('The email was rejected: domain not verified');
    });
    await expect(rejected.handler.run(job(), context())).rejects.toBeInstanceOf(NonRetryableJobError);
    expect(rejected.recorded[0]).toMatchObject({ p_status: 'failed', p_detail: 'The email was rejected: domain not verified' });

    const noUrl = setup(DETAILS, undefined, null);
    await expect(noUrl.handler.run(job(), context())).rejects.toBeInstanceOf(NonRetryableJobError);
    expect(noUrl.recorded[0]).toMatchObject({ p_status: 'failed' });
  });

  it('lets temporary failures retry, and records the failure only on the last attempt', async () => {
    const flaky = setup(DETAILS, async () => {
      throw new Error('timeout');
    });
    await expect(flaky.handler.run(job(1), context())).rejects.toThrow('timeout');
    expect(flaky.recorded).toEqual([]);
    await expect(flaky.handler.run(job(4), context())).rejects.toThrow('timeout');
    expect(flaky.recorded[0]).toMatchObject({ p_status: 'failed', p_detail: 'timeout' });
  });
});
