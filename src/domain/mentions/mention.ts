import { z } from 'zod';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export const MENTION_SOURCES = ['news', 'hacker_news', 'bluesky', 'feeds'] as const;
export type MentionSource = (typeof MENTION_SOURCES)[number];

export const MENTION_SOURCE_INFO: Record<MentionSource, { label: string; description: string; color: PaletteColor }> = {
  news: { label: 'News & blogs', description: 'Online news worldwide, via the GDELT Project (refreshed every 15 minutes).', color: 'chart-1' },
  hacker_news: { label: 'Hacker News', description: 'Stories and comments on news.ycombinator.com.', color: 'chart-4' },
  bluesky: { label: 'Bluesky', description: 'Public posts. Needs a Bluesky app password on the worker.', color: 'chart-2' },
  feeds: {
    label: 'Your feeds',
    description: 'RSS or Atom feeds you add — e.g. a Google Alert set to deliver to an RSS feed, or industry blogs.',
    color: 'chart-5',
  },
};

export const MENTION_STATUSES = ['new', 'handled', 'ignored'] as const;
export type MentionStatus = (typeof MENTION_STATUSES)[number];

export const MENTION_STATUS_LABELS: Record<MentionStatus, string> = { new: 'New', handled: 'Handled', ignored: 'Ignored' };

export type MentionQuery = {
  id: string;
  name: string;
  terms: string[];
  contextTerms: string[];
  excludedTerms: string[];
  sources: MentionSource[];
  feedUrls: string[];
  isActive: boolean;
  lastPolledAt: string | null;
  lastError: string;
};

export type Mention = {
  id: string;
  queryId: string;
  source: MentionSource;
  url: string;
  title: string;
  snippet: string;
  author: string;
  domain: string;
  publishedAt: string | null;
  discoveredAt: string;
  reach: number | null;
  /** Null when the page couldn't be checked. */
  hasLink: boolean | null;
  status: MentionStatus;
};

export const MAX_MENTION_QUERIES = 10;

const term = z.string().trim().min(2, 'Each term needs at least 2 characters.').max(80, 'Keep each term under 80 characters.');

/** What an editor enters to watch a query. */
export const mentionQueryInputSchema = z.object({
  name: z.string().trim().min(1, 'Give the query a name.').max(80),
  terms: z.array(term).min(1, 'Add at least one term to watch.').max(5, 'Up to 5 terms.'),
  contextTerms: z.array(term).max(10, 'Up to 10 context terms.'),
  excludedTerms: z.array(term).max(10, 'Up to 10 excluded terms.'),
  sources: z.array(z.enum(MENTION_SOURCES)).min(1, 'Choose at least one source.'),
  feedUrls: z
    .array(
      z
        .string()
        .trim()
        .max(500)
        .regex(/^https:\/\/[^\s/]+\.[^\s]+$/, 'Feeds must be https:// addresses.'),
    )
    .max(10, 'Up to 10 feeds.'),
  isActive: z.boolean(),
});

export type MentionQueryInput = z.infer<typeof mentionQueryInputSchema>;

export const EMPTY_MENTION_QUERY: MentionQueryInput = {
  name: '',
  terms: [],
  contextTerms: [],
  excludedTerms: [],
  sources: ['news', 'hacker_news'],
  feedUrls: [],
  isActive: true,
};

export function toMentionQueryInput(query: MentionQuery): MentionQueryInput {
  return {
    name: query.name,
    terms: query.terms,
    contextTerms: query.contextTerms,
    excludedTerms: query.excludedTerms,
    sources: query.sources,
    feedUrls: query.feedUrls,
    isActive: query.isActive,
  };
}

/** The domain for outreach: "www.news.example" → "news.example". */
export function outreachDomainOf(mention: Pick<Mention, 'domain' | 'url'>): string {
  let host = mention.domain;
  if (!host) {
    try {
      host = new URL(mention.url).hostname;
    } catch {
      host = '';
    }
  }
  return host.toLowerCase().replace(/^www\./, '');
}
