import 'server-only';
import { z } from 'zod';
import { SOCIAL_NETWORKS } from '@/domain/social/socialNetworks';
import { SocialApiError } from '@/server/social/SocialApiError';
import type { SocialPublisher } from '@/server/social/SocialPublisher';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { JobContext, JobHandler } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';

const detailsSchema = z.object({
  postId: z.uuid(),
  clientId: z.uuid(),
  title: z.string().default(''),
  targets: z.array(
    z.object({
      targetId: z.uuid(),
      network: z.enum(SOCIAL_NETWORKS),
      externalId: z.string(),
      accountName: z.string(),
      accountStatus: z.enum(['active', 'needs_reconnect']),
      sealedToken: z.string(),
      body: z.string(),
      linkUrl: z.string(),
      imageUrl: z.string(),
    }),
  ),
});

/**
 * Publishes a scheduled post to each of its accounts. Each result is recorded as it happens;
 * accounts already published are never sent again. Temporary failures (network errors, rate
 * limits, outages) are retried with the job; permanent ones fail straight away and alert the team.
 */
export class SocialPublishJobHandler implements JobHandler {
  readonly kind = 'social_publish';
  readonly leaseSeconds = 300;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    private readonly workerId: string,
    private readonly publisher: SocialPublisher,
  ) {}

  async run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown>> {
    const { data, error } = await this.supabase.rpc('job_social_publish_targets', { p_job_secret: this.jobSecret, p_job_id: job.id, p_worker: this.workerId });
    if (error) throw new Error(`Reading the post failed: ${error.message}`);
    if (data === null) return { skipped: 'The post was deleted.' };
    const post = detailsSchema.parse(data);

    let published = 0;
    let retryable = 0;
    for (const target of post.targets) {
      context.signal.throwIfAborted();
      context.reportProgress({ step: `Publishing to ${target.accountName}` });
      if (target.accountStatus === 'needs_reconnect') {
        await this.record(job, target.targetId, 'failed', { error: `Reconnect ${target.accountName} in Social → Accounts, then schedule it again.` });
        continue;
      }
      try {
        const result = await this.publisher.publish({ clientId: post.clientId, title: post.title, ...target });
        await this.record(job, target.targetId, 'published', { externalId: result.externalId, url: result.url });
        published += 1;
      } catch (failure) {
        const isPermanent = failure instanceof SocialApiError && failure.status >= 400 && failure.status < 500 && failure.status !== 429;
        if (!isPermanent) retryable += 1;
        const message = failure instanceof Error ? failure.message : 'Publishing failed.';
        await this.record(job, target.targetId, 'failed', {
          error: message,
          needsReconnect: failure instanceof SocialApiError && failure.needsReconnect,
        });
        context.log.warn('Social target failed', { postId: post.postId, network: target.network, permanent: isPermanent, reason: message });
      }
    }

    // Temporary failures get another attempt (only the failed accounts are sent again).
    if (retryable > 0 && job.attempt < job.maxAttempts) throw new Error(`${retryable} account(s) failed temporarily; retrying.`);
    const { data: status, error: finishError } = await this.supabase.rpc('job_finish_social_post', {
      p_job_secret: this.jobSecret,
      p_job_id: job.id,
      p_worker: this.workerId,
    });
    if (finishError) throw new Error(`Settling the post failed: ${finishError.message}`);
    context.log.info('Social post settled', { postId: post.postId, status, published });
    return { postId: post.postId, status, published };
  }

  private async record(
    job: ClaimedJob,
    targetId: string,
    status: 'published' | 'failed',
    result: { externalId?: string; url?: string; error?: string; needsReconnect?: boolean },
  ): Promise<void> {
    const { error } = await this.supabase.rpc('job_record_social_target', {
      p_job_secret: this.jobSecret,
      p_job_id: job.id,
      p_worker: this.workerId,
      p_target_id: targetId,
      p_status: status,
      p_external_post_id: result.externalId ?? '',
      p_external_url: result.url ?? '',
      p_error: result.error ?? '',
      p_account_needs_reconnect: result.needsReconnect ?? false,
    });
    if (error) throw new Error(`Recording the result failed: ${error.message}`);
  }
}
