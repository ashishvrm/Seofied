import 'server-only';

export type EmailAttachment = { filename: string; content: Buffer; contentType: string };

export type EmailMessage = {
  to: readonly string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: readonly EmailAttachment[];
  /** Same key, same email: a retried job never sends twice. */
  idempotencyKey?: string;
};

/** Sends email. Implementations: Resend in production, a log-folder writer in development. */
export interface EmailSender {
  readonly isLive: boolean;
  send(message: EmailMessage): Promise<{ id: string }>;
}

/** Raised for problems a retry can't fix (bad address, unverified sender domain). */
export class EmailRejectedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmailRejectedError';
  }
}
