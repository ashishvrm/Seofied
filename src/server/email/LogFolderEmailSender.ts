import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Logger } from '@/server/logging';
import type { EmailMessage, EmailSender } from './EmailSender';

/**
 * Development stand-in when no email provider is configured: each email (and its attachments) is
 * written to <log folder>/emails so it can be opened and checked, and nothing leaves the machine.
 */
export class LogFolderEmailSender implements EmailSender {
  readonly isLive = false;

  constructor(
    private readonly directory: string,
    private readonly log: Logger,
  ) {}

  async send(message: EmailMessage): Promise<{ id: string }> {
    const id = `local-${randomUUID()}`;
    const folder = path.join(this.directory, id);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, 'email.html'), message.html);
    await writeFile(path.join(folder, 'email.txt'), `To: ${message.to.join(', ')}\nSubject: ${message.subject}\n\n${message.text}`);
    for (const attachment of message.attachments ?? []) await writeFile(path.join(folder, path.basename(attachment.filename)), attachment.content);
    this.log.info('Email written to the log folder (no email provider configured)', { id, recipients: message.to.length, subject: message.subject });
    return { id };
  }
}
