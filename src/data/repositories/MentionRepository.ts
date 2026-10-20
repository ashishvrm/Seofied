import { z } from 'zod';
import { MENTION_SOURCES, MENTION_STATUSES, type Mention, type MentionQuery, type MentionQueryInput, type MentionStatus } from '@/domain/mentions/mention';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const QUERY_COLUMNS = 'id, name, terms, context_terms, excluded_terms, sources, feed_urls, is_active, last_polled_at, last_error';
const MENTION_COLUMNS = 'id, query_id, source, url, title, snippet, author, domain, published_at, discovered_at, reach, has_link, status';
/** The feed shows the last 90 days; charts use the last 30. */
const FEED_DAYS = 90;
const FEED_LIMIT = 1000;

type QueryRow = Pick<
  Tables<'mention_queries'>,
  'id' | 'name' | 'terms' | 'context_terms' | 'excluded_terms' | 'sources' | 'feed_urls' | 'is_active' | 'last_polled_at' | 'last_error'
>;
type MentionRow = Pick<
  Tables<'mentions'>,
  'id' | 'query_id' | 'source' | 'url' | 'title' | 'snippet' | 'author' | 'domain' | 'published_at' | 'discovered_at' | 'reach' | 'has_link' | 'status'
>;

const sourcesSchema = z.array(z.enum(MENTION_SOURCES));
const sourceSchema = z.enum(MENTION_SOURCES);
const statusSchema = z.enum(MENTION_STATUSES);

/** The client's watched queries and the mentions the worker found for them. */
export class MentionRepository extends SupabaseRepository {
  async queries(clientId: string): Promise<MentionQuery[]> {
    const rows = await this.required(
      'List mention queries',
      this.supabase.from('mention_queries').select(QUERY_COLUMNS).eq('client_id', clientId).order('created_at'),
    );
    return rows.map(MentionRepository.toQuery);
  }

  async saveQuery(clientId: string, input: MentionQueryInput, queryId: string | null): Promise<void> {
    const values = {
      name: input.name,
      terms: input.terms,
      context_terms: input.contextTerms,
      excluded_terms: input.excludedTerms,
      sources: input.sources,
      feed_urls: input.feedUrls,
      is_active: input.isActive,
    };
    const request = queryId
      ? this.supabase.from('mention_queries').update(values).eq('id', queryId)
      : this.supabase.from('mention_queries').insert({ client_id: clientId, ...values });
    await this.execute('Save mention query', request);
  }

  async deleteQuery(queryId: string): Promise<void> {
    await this.execute('Delete mention query', this.supabase.from('mention_queries').delete().eq('id', queryId));
  }

  /** Mentions from the last 90 days, newest first. */
  async mentions(clientId: string, now = new Date()): Promise<Mention[]> {
    const since = new Date(now.getTime() - FEED_DAYS * 86_400_000).toISOString();
    const rows = await this.required(
      'List mentions',
      this.supabase
        .from('mentions')
        .select(MENTION_COLUMNS)
        .eq('client_id', clientId)
        .gte('discovered_at', since)
        .order('discovered_at', { ascending: false })
        .limit(FEED_LIMIT),
    );
    return rows.map(MentionRepository.toMention).sort((a, b) => (b.publishedAt ?? b.discoveredAt).localeCompare(a.publishedAt ?? a.discoveredAt));
  }

  async setStatus(mentionIds: readonly string[], status: MentionStatus): Promise<void> {
    await this.execute(
      'Update mention status',
      this.supabase
        .from('mentions')
        .update({ status })
        .in('id', [...mentionIds]),
    );
  }

  private static toQuery(row: QueryRow): MentionQuery {
    return {
      id: row.id,
      name: row.name,
      terms: row.terms,
      contextTerms: row.context_terms,
      excludedTerms: row.excluded_terms,
      sources: sourcesSchema.parse(row.sources),
      feedUrls: row.feed_urls,
      isActive: row.is_active,
      lastPolledAt: row.last_polled_at,
      lastError: row.last_error,
    };
  }

  private static toMention(row: MentionRow): Mention {
    return {
      id: row.id,
      queryId: row.query_id,
      source: sourceSchema.parse(row.source),
      url: row.url,
      title: row.title,
      snippet: row.snippet,
      author: row.author,
      domain: row.domain,
      publishedAt: row.published_at,
      discoveredAt: row.discovered_at,
      reach: row.reach,
      hasLink: row.has_link,
      status: statusSchema.parse(row.status),
    };
  }
}
