import 'server-only';
import { z } from 'zod';
import { EmailRejectedError, type EmailMessage, type EmailSender } from './EmailSender';

const RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 20_000;

/** Sends through Resend's HTTP API (https://resend.com/docs/api-reference/emails/send-email). */
export class ResendEmailSender implements EmailSender {
  readonly isLive = true;

  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async send(message: EmailMessage): Promise<{ id: string }> {
    const response = await this.fetchImpl(RESEND_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        'content-type': 'application/json',
        ...(message.idempotencyKey ? { 'idempotency-key': message.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: this.from,
        to: [...message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        ...(message.attachments?.length
          ? {
              attachments: message.attachments.map((attachment) => ({
                filename: attachment.filename,
                content: attachment.content.toString('base64'),
                content_type: attachment.contentType,
              })),
            }
          : {}),
      }),
    });
    const body: unknown = await response.json().catch(() => ({}));
    if (response.ok) return { id: z.object({ id: z.string() }).parse(body).id };
    const detail = z.object({ message: z.string() }).safeParse(body).data?.message ?? `HTTP ${response.status}`;
    // 4xx (other than rate limits) won't succeed on retry: bad recipients, unverified domain, wrong key.
    if (response.status >= 400 && response.status < 500 && response.status !== 429) throw new EmailRejectedError(`The email was rejected: ${detail}`);
    throw new Error(`Sending email failed: ${detail}`);
  }
}
