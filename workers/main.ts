/**
 * The Seofied worker service: runs queued background jobs (site audits, report emails, server log
 * analysis, mention monitoring, social publishing) without a web request's time limit. Run with `npm run worker`; deploy the image in
 * workers/Dockerfile to Cloud Run. Needs the same NEXT_PUBLIC_SUPABASE_* values as the app and CRON_SECRET (the job secret).
 * It holds no service key: every database call is a function that checks the job secret.
 */
import { hostname } from 'node:os';
import { JobQueue } from '@/server/jobs/JobQueue';
import { JobRunner } from '@/server/jobs/JobRunner';
import { createEmailSender } from '@/server/email/createEmailSender';
import { LogAnalysisJobHandler } from '@/server/jobs/handlers/LogAnalysisJobHandler';
import { MentionPollJobHandler } from '@/server/jobs/handlers/MentionPollJobHandler';
import { SocialPublishJobHandler } from '@/server/jobs/handlers/SocialPublishJobHandler';
import { LinkedInClient } from '@/server/social/LinkedInClient';
import { MetaClient } from '@/server/social/MetaClient';
import { SocialPublisher } from '@/server/social/SocialPublisher';
import { BlueskySource } from '@/server/mentions/BlueskySource';
import { FeedSource } from '@/server/mentions/FeedSource';
import { GdeltNewsSource } from '@/server/mentions/GdeltNewsSource';
import { HackerNewsSource } from '@/server/mentions/HackerNewsSource';
import { MentionLinkChecker } from '@/server/mentions/MentionLinkChecker';
import { ReportDeliveryJobHandler } from '@/server/jobs/handlers/ReportDeliveryJobHandler';
import { SiteAuditJobHandler } from '@/server/jobs/handlers/SiteAuditJobHandler';
import { WorkerService } from '@/server/jobs/WorkerService';
import { ServerConfig } from '@/server/config/ServerConfig';
import { PublicConfig } from '@/lib/config/PublicConfig';
import { LogFileReader } from '@/server/serverLogs/LogFileReader';
import { logger } from '@/server/logging';
import { ReportPdfRenderer } from '@/server/reports/ReportPdfRenderer';
import { ChromiumPageRenderer } from '@/server/siteAudit/ChromiumPageRenderer';
import { SafeHttpClient } from '@/server/siteAudit/SafeHttpClient';
import { SiteAuditService } from '@/server/siteAudit/SiteAuditService';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

const SCHEDULE_CHECK_MS = 60_000;
const DELIVERY_CHECK_MS = 5 * 60_000;
const MENTION_CHECK_MS = 5 * 60_000;
/** Scheduled posts go out within a minute of their time. */
const SOCIAL_CHECK_MS = 30_000;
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
  const appUrl = ServerConfig.appUrl;
  if (!appUrl) log.warn('APP_URL is not set: scheduled report emails will fail until it is');
  const pdf = new ReportPdfRenderer(appUrl ?? 'http://localhost:3000', log.child('pdf'));
  const email = createEmailSender(log.child('email'));
  const http = new SafeHttpClient();
  const pageRenderer = new ChromiumPageRenderer(http, log.child('render'));
  if (!email.isLive) log.warn('No email provider configured (RESEND_API_KEY, EMAIL_FROM): emails are written to the log folder');
  const runner = new JobRunner(
    queue,
    [
      new SiteAuditJobHandler(supabase, jobSecret, workerId, pageRenderer),
      new ReportDeliveryJobHandler(supabase, jobSecret, workerId, { email, pdf, appUrl }),
      new LogAnalysisJobHandler(supabase, jobSecret, workerId, new LogFileReader(PublicConfig.supabaseUrl)),
      new MentionPollJobHandler(
        supabase,
        jobSecret,
        workerId,
        [new GdeltNewsSource(), new HackerNewsSource(), new BlueskySource(ServerConfig.bluesky), new FeedSource(http)],
        new MentionLinkChecker(http),
      ),
      new SocialPublishJobHandler(
        supabase,
        jobSecret,
        workerId,
        new SocialPublisher(
          {
            linkedIn: ServerConfig.linkedIn ? new LinkedInClient(ServerConfig.linkedIn) : null,
            meta: ServerConfig.meta ? new MetaClient(ServerConfig.meta) : null,
          },
          PublicConfig.supabaseUrl,
        ),
      ),
    ],
    log,
    { concurrency: ServerConfig.workerConcurrency },
  );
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
      {
        name: 'queue due report emails',
        everyMs: DELIVERY_CHECK_MS,
        run: async () => {
          const { data, error } = await supabase.rpc('job_queue_due_report_deliveries', { p_job_secret: jobSecret });
          if (error) throw new Error(`Queueing report emails failed: ${error.message}`);
          if (data) log.info('Report emails queued', { count: data });
        },
      },
      {
        name: 'queue mention polls',
        everyMs: MENTION_CHECK_MS,
        run: async () => {
          const { data, error } = await supabase.rpc('job_queue_due_mention_polls', { p_job_secret: jobSecret });
          if (error) throw new Error(`Queueing mention polls failed: ${error.message}`);
          if (data) log.info('Mention polls queued', { count: data });
        },
      },
      {
        name: 'queue due social posts',
        everyMs: SOCIAL_CHECK_MS,
        run: async () => {
          const { data, error } = await supabase.rpc('job_queue_due_social_posts', { p_job_secret: jobSecret });
          if (error) throw new Error(`Queueing social posts failed: ${error.message}`);
          if (data) log.info('Social posts queued', { count: data });
        },
      },
    ],
    log,
    [() => pdf.close(), () => pageRenderer.close()],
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
