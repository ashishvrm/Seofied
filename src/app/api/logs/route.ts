import { z } from 'zod';
import type { SerializedError } from '@/lib/logging/LogRecord';
import { ApiRoute } from '@/server/http/ApiRoute';
import { logger } from '@/server/logging';

const serializedErrorSchema: z.ZodType<SerializedError> = z.object({
  name: z.string().max(200),
  message: z.string().max(2000),
  stack: z.string().max(8000).optional(),
  code: z.string().max(100).optional(),
  cause: z.lazy(() => serializedErrorSchema).optional(),
});

const clientLogBatchSchema = z.object({
  entries: z
    .array(
      z.object({
        level: z.enum(['info', 'warn', 'error']),
        message: z.string().min(1).max(1000),
        timestamp: z.iso.datetime(),
        page: z.string().max(300),
        tabId: z.string().max(64),
        context: z.record(z.string(), z.unknown()).optional(),
        error: serializedErrorSchema.optional(),
      }),
    )
    .min(1)
    .max(20),
});

const browserLog = logger.child('browser');

/** Receives batched warnings and errors from the browser and writes them to the log files. */
export const POST = new ApiRoute({
  name: 'logs.ingest',
  auth: 'optional',
  body: clientLogBatchSchema,
  rateLimit: { limit: 30, windowMs: 60_000 },
}).handle(async ({ body, user, requestId }) => {
  for (const entry of body.entries) {
    browserLog.writeExternal({
      timestamp: entry.timestamp,
      level: entry.level,
      message: entry.message,
      source: 'browser',
      scope: 'browser',
      requestId,
      userId: user?.id,
      route: entry.page,
      context: { ...entry.context, tabId: entry.tabId },
      error: entry.error,
    });
  }
  return { accepted: body.entries.length };
});
