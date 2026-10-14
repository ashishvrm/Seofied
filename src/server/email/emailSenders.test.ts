import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import { EmailRejectedError } from './EmailSender';
import { LogFolderEmailSender } from './LogFolderEmailSender';
import { ResendEmailSender } from './ResendEmailSender';

const message = {
  to: ['client@example.com'],
  subject: 'Report',
  html: '<p>Hi</p>',
  text: 'Hi',
  attachments: [{ filename: 'report.pdf', content: Buffer.from('%PDF'), contentType: 'application/pdf' }],
  idempotencyKey: 'delivery-1',
};

const respond = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('ResendEmailSender', () => {
  it('posts the email with the key, idempotency key and base64 attachments', async () => {
    const fetchImpl = respond(200, { id: 'msg_1' });
    const result = await new ResendEmailSender('re_test', 'Reports <r@agency.test>', fetchImpl as unknown as typeof fetch).send(message);
    expect(result).toEqual({ id: 'msg_1' });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers).toMatchObject({ authorization: 'Bearer re_test', 'idempotency-key': 'delivery-1' });
    expect(JSON.parse(String(init.body))).toMatchObject({
      from: 'Reports <r@agency.test>',
      to: ['client@example.com'],
      attachments: [{ filename: 'report.pdf', content: Buffer.from('%PDF').toString('base64'), content_type: 'application/pdf' }],
    });
  });

  it('treats client errors as final and server errors or rate limits as retryable', async () => {
    const send = (status: number) => new ResendEmailSender('k', 'f', respond(status, { message: 'nope' }) as unknown as typeof fetch).send(message);
    await expect(send(422)).rejects.toBeInstanceOf(EmailRejectedError);
    await expect(send(429)).rejects.not.toBeInstanceOf(EmailRejectedError);
    await expect(send(500)).rejects.toThrow('Sending email failed: nope');
  });
});

describe('LogFolderEmailSender', () => {
  it('writes the email and attachments to a folder instead of sending', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'seofied-mail-'));
    const log = { info: vi.fn() } as unknown as Logger;
    const sender = new LogFolderEmailSender(directory, log);
    const { id } = await sender.send({ ...message, attachments: [{ ...message.attachments[0], filename: '../escape.pdf' }] });
    expect(sender.isLive).toBe(false);
    expect((await readdir(path.join(directory, id))).sort()).toEqual(['email.html', 'email.txt', 'escape.pdf']);
    expect(await readFile(path.join(directory, id, 'email.txt'), 'utf8')).toContain('Subject: Report');
  });
});
