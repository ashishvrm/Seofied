/**
 * The Seofied worker service: runs queued background jobs (site audits today) without a web
 * request's time limit. Run with `npm run worker`; deploy the image in workers/Dockerfile to Cloud
 * Run. Needs the same NEXT_PUBLIC_SUPABASE_* values as the app and CRON_SECRET (the job secret).
 * It holds no service key: every database call is a function that checks the job secret.
 */
import { hostname } from 'node:os';
import { JobQueue } from '@/server/jobs/JobQueue';
import { JobRunner } from '@/server/jobs/JobRunner';
import { SiteAuditJobHandler } from '@/server/jobs/handlers/SiteAuditJobHandler';
import { WorkerService } from '@/server/jobs/WorkerService';
import { ServerConfig } from '@/server/config/ServerConfig';
import { logger } from '@/server/logging';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

const SCHEDULE_CHECK_MS = 60_000;
const MAX_SCHEDULED_PER_CHECK = 20;

async function main(): Promise<void> {
  const log = logger.child('worker');
  const jobSecret = ServerConfig.cronSecret;
  if (!jobSecret) throw new Error('CRON_SECRET is required: the worker presents it to the database as the job secret.');

  process.on('unhandledRejection', (reason) => log.error('Unhandled promise rejection', reason));
  process.on('uncaughtException', (error) => log.fatal('Uncaught exception', error));

  const workerId = ServerConfig.workerId ?? `${hostname()}:${process.pid}`;
  const supabase = createJobSupabase();
  const queue = new JobQueue(supabase, jobSecret, workerId);
  const runner = new JobRunner(queue, [new SiteAuditJobHandler(supabase, jobSecret, workerId)], log, { concurrency: ServerConfig.workerConcurrency });
  const audits = new SiteAuditService(supabase);
  const service = new WorkerService(
    runner,
    [
      {
        name: 'queue scheduled site audits',
        everyMs: SCHEDULE_CHECK_MS,
        run: async () => {
          for (let queued = 0; queued < MAX_SCHEDULED_PER_CHECK && (await audits.queueNextScheduled(jobSecret)); queued += 1)
            log.info('Scheduled site audit queued');
        },
      },
    ],
    log,
  );

  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(signal, () => {
      log.info('Shutdown signal received', { signal });
      void service.stop().then(() => process.exit(0));
    });
  }
  await service.start(Number(process.env.PORT) || 8080);
  log.info('Worker started', { workerId, concurrency: ServerConfig.workerConcurrency, nodeVersion: process.version });
}

main().catch((error: unknown) => {
  logger.fatal('Worker failed to start', error);
  process.exit(1);
});
