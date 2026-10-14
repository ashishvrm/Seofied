import 'server-only';
import path from 'node:path';
import { ServerConfig } from '@/server/config/ServerConfig';
import type { Logger } from '@/server/logging';
import type { EmailSender } from './EmailSender';
import { LogFolderEmailSender } from './LogFolderEmailSender';
import { ResendEmailSender } from './ResendEmailSender';

/** Resend when RESEND_API_KEY and EMAIL_FROM are set; otherwise emails go to <log folder>/emails. */
export function createEmailSender(log: Logger): EmailSender {
  const email = ServerConfig.email;
  return email ? new ResendEmailSender(email.apiKey, email.from) : new LogFolderEmailSender(path.join(ServerConfig.logDirectory, 'emails'), log);
}
