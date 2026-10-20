import 'server-only';
import { z } from 'zod';
import { MENTION_SOURCE_INFO, MENTION_SOURCES, type MentionSource } from '@/domain/mentions/mention';
import { MentionMatcher } from '@/domain/mentions/MentionMatcher';
import type { MentionLinkChecker } from '@/server/mentions/MentionLinkChecker';
import { SourceUnavailableError, type FoundMention, type MentionSourceAdapter } from '@/server/mentions/MentionSourceAdapter';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { Json } from '@/lib/supabase/database.types';
import type { JobContext, JobHandler } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';

const MAX_SAVED = 300;

const querySchema = z.object({
  queryId: z.uuid(),
  terms: z.array(z.string()).min(1),
  contextTerms: z.array(z.string()),
  excludedTerms: z.array(z.string()),
  sources: z.array(z.enum(MENTION_SOURCES)),
  feedUrls: z.array(z.string()),
  clientDomains: z.array(z.string()),
  since: z.string(),
});

/**
 * Polls one mention query across its sources: searches each, keeps what really matches the query,
 * checks whether mentioning pages link to the client, and saves the new ones. A source that's busy
 * or not set up is noted on the query, not a failure; the job retries only when every source broke.
 */
export class MentionPollJobHandler implements JobHandler {
  readonly kind = 'mention_poll';
  readonly leaseSeconds = 300;
  private readonly adapters: Map<MentionSource, MentionSourceAdapter>;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    private readonly workerId: string,
    adapters: readonly MentionSourceAdapter[],
    private readonly linkChecker: MentionLinkChecker,
  ) {
    this.adapters = new Map(adapters.map((adapter) => [adapter.source, adapter]));
  }

  async run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown>> {
    const { data, error } = await this.supabase.rpc('job_mention_query', { p_job_secret: this.jobSecret, p_job_id: job.id, p_worker: this.workerId });
    if (error) throw new Error(`Reading the mention query failed: ${error.message}`);
    if (data === null) return { skipped: 'The query was deleted.' };
    const query = querySchema.parse(data);
    const matcher = new MentionMatcher(query);
    const search = { ...query, since: new Date(query.since), signal: context.signal };

    const found = new Map<string, FoundMention>();
    const notes: string[] = [];
    let failedSources = 0;
    for (const source of query.sources) {
      const adapter = this.adapters.get(source);
      const label = MENTION_SOURCE_INFO[source].label;
      if (!adapter) {
        notes.push(`${label}: not available on this worker.`);
        continue;
      }
      try {
        context.reportProgress({ step: `Searching ${label}` });
        for (const mention of await adapter.search(search)) {
          if ((adapter.matchesExactly || matcher.matches(mention.text)) && !found.has(mention.url))
            found.set(mention.url, { ...mention, snippet: matcher.excerpt(mention.snippet) });
        }
      } catch (failure) {
        context.signal.throwIfAborted();
        if (failure instanceof SourceUnavailableError) notes.push(`${label}: ${failure.message}`);
        else {
          failedSources += 1;
          notes.push(`${label}: the search failed; it will be retried.`);
          context.log.warn('Mention source failed', { source, error: failure instanceof Error ? failure.message : String(failure) });
        }
      }
    }
    if (failedSources > 0 && failedSources === query.sources.length) throw new Error('Every mention source failed.');

    const mentions = [...found.values()].slice(0, MAX_SAVED);
    context.reportProgress({ step: 'Checking links' });
    await this.linkChecker.check(mentions, query.clientDomains, context.signal);
    const { data: saved, error: saveError } = await this.supabase.rpc('job_save_mentions', {
      p_job_secret: this.jobSecret,
      p_job_id: job.id,
      p_worker: this.workerId,
      p_mentions: mentions.map(toRow) as unknown as Json,
      p_error: notes.join(' '),
    });
    if (saveError) throw new Error(`Saving mentions failed: ${saveError.message}`);
    context.log.info('Mentions polled', { queryId: query.queryId, found: mentions.length, new: saved, notes: notes.length });
    return { queryId: query.queryId, found: mentions.length, new: saved ?? 0 };
  }
}

/** The columns job_save_mentions reads. */
function toRow(mention: FoundMention) {
  return {
    source: mention.source,
    url: mention.url,
    title: mention.title,
    snippet: mention.snippet,
    author: mention.author,
    domain: mention.domain,
    language: mention.language,
    published_at: mention.publishedAt,
    reach: mention.reach,
    has_link: mention.hasLink,
  };
}
