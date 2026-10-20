import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import type { MentionLinkChecker } from '@/server/mentions/MentionLinkChecker';
import { SourceUnavailableError, type FoundMention, type MentionSourceAdapter } from '@/server/mentions/MentionSourceAdapter';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { ClaimedJob } from '../JobQueue';
import { MentionPollJobHandler } from './MentionPollJobHandler';

const QUERY = {
  queryId: '11111111-1111-4111-8111-111111111111',
  terms: ['Halcyon Health'],
  contextTerms: [],
  excludedTerms: [],
  sources: ['news', 'hacker_news', 'bluesky'],
  feedUrls: [],
  clientDomains: ['halcyon.example'],
  since: '2026-10-13T00:00:00Z',
};

const job: ClaimedJob = { id: 'job-1', kind: 'mention_poll', workspaceId: 'w', clientId: 'c', payload: {}, attempt: 1, maxAttempts: 3 };
const context = () => ({ log: { info: vi.fn(), warn: vi.fn() } as unknown as Logger, signal: new AbortController().signal, reportProgress: vi.fn() });

const mention = (source: FoundMention['source'], url: string, text: string): FoundMention => ({
  source,
  url,
  title: text,
  snippet: '',
  author: '',
  domain: '',
  language: '',
  publishedAt: '2026-10-19T10:00:00Z',
  reach: null,
  hasLink: null,
  text,
});

const adapter = (source: FoundMention['source'], matchesExactly: boolean, search: MentionSourceAdapter['search']): MentionSourceAdapter => ({
  source,
  matchesExactly,
  search,
});

function setup(adapters: MentionSourceAdapter[], query: unknown = QUERY) {
  const saved: Record<string, unknown>[] = [];
  const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => {
    if (name === 'job_mention_query') return { data: query, error: null };
    saved.push(args);
    return { data: 1, error: null };
  });
  const linkChecker = { check: vi.fn(async () => undefined) } as unknown as MentionLinkChecker;
  return { handler: new MentionPollJobHandler({ rpc } as unknown as ServerSupabase, 'secret', 'worker-1', adapters, linkChecker), saved, linkChecker };
}

describe('MentionPollJobHandler', () => {
  it('keeps exact matches, re-checks fuzzy sources and notes unavailable ones', async () => {
    const { handler, saved, linkChecker } = setup([
      adapter('news', true, async () => [mention('news', 'https://news.example/a', 'Title without the name')]),
      adapter('hacker_news', false, async () => [
        mention('hacker_news', 'https://hn/1', 'Halcyon Health is hiring'),
        mention('hacker_news', 'https://hn/2', 'busabase is not it'),
        mention('hacker_news', 'https://news.example/a', 'Halcyon Health duplicate'),
      ]),
      adapter('bluesky', false, async () => {
        throw new SourceUnavailableError('Bluesky isn’t set up.');
      }),
    ]);
    expect(await handler.run(job, context())).toEqual({ queryId: QUERY.queryId, found: 2, new: 1 });
    expect(linkChecker.check).toHaveBeenCalled();
    const rows = saved[0].p_mentions as { url: string; published_at: string }[];
    expect(rows.map((row) => row.url)).toEqual(['https://news.example/a', 'https://hn/1']);
    expect(rows[0]).not.toHaveProperty('text');
    expect(rows[0].published_at).toBe('2026-10-19T10:00:00Z');
    expect(saved[0].p_error).toBe('Bluesky: Bluesky isn’t set up.');
  });

  it('retries only when every source failed', async () => {
    const broken = () => {
      throw new Error('socket hang up');
    };
    const allBroken = setup([
      adapter('news', true, async () => broken()),
      adapter('hacker_news', false, async () => broken()),
      adapter('bluesky', false, async () => broken()),
    ]);
    await expect(allBroken.handler.run(job, context())).rejects.toThrow('Every mention source failed.');
    const oneBroken = setup([adapter('news', true, async () => broken()), adapter('hacker_news', false, async () => [])]);
    await expect(oneBroken.handler.run(job, context())).resolves.toMatchObject({ found: 0 });
    expect(String(oneBroken.saved[0].p_error)).toContain('News & blogs: the search failed');
    expect(String(oneBroken.saved[0].p_error)).toContain('Bluesky: not available on this worker.');
  });

  it('skips deleted queries', async () => {
    expect(await setup([], null).handler.run(job, context())).toEqual({ skipped: 'The query was deleted.' });
  });
});
