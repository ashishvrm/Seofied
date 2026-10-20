import 'server-only';
import { load } from 'cheerio';
import type { SafeHttpClient } from '@/server/siteAudit/SafeHttpClient';
import {
  hostOf,
  MENTION_USER_AGENT,
  plainText,
  SourceUnavailableError,
  type FoundMention,
  type MentionSearch,
  type MentionSourceAdapter,
} from './MentionSourceAdapter';

const MAX_FEED_BYTES = 3 * 1024 * 1024;
const MAX_ITEMS_PER_FEED = 100;

/**
 * The client's own RSS and Atom feeds — a Google Alert delivered as a feed, industry blogs,
 * podcasts. Feeds are fetched like crawled pages (public addresses only), items newer than the
 * last poll are kept, and Google's redirect links are unwrapped to the real article.
 */
export class FeedSource implements MentionSourceAdapter {
  readonly source = 'feeds' as const;
  readonly matchesExactly = false;

  constructor(private readonly http: SafeHttpClient) {}

  async search(search: MentionSearch): Promise<FoundMention[]> {
    const found: FoundMention[] = [];
    const failures: string[] = [];
    for (const feedUrl of search.feedUrls) {
      search.signal.throwIfAborted();
      try {
        const response = await this.http.request(feedUrl, {
          method: 'GET',
          userAgent: MENTION_USER_AGENT,
          readBody: true,
          timeoutMs: 20_000,
          maxBytes: MAX_FEED_BYTES,
        });
        if (response.statusCode !== 200 || response.body === null) throw new Error(`HTTP ${response.statusCode}`);
        found.push(...parseFeed(response.body).filter((item) => !item.publishedAt || new Date(item.publishedAt) >= search.since));
      } catch (error) {
        failures.push(`${hostOf(feedUrl)}: ${error instanceof Error ? error.message : 'unreadable'}`);
      }
    }
    if (failures.length && !found.length && failures.length === search.feedUrls.length)
      throw new SourceUnavailableError(`No feed could be read (${failures.join('; ')}).`);
    return found;
  }
}

/** Items of an RSS 2.0, RSS 1.0 (RDF) or Atom document. */
export function parseFeed(xml: string): FoundMention[] {
  const $ = load(xml, { xml: true });
  const items: FoundMention[] = [];
  $('item, entry')
    .slice(0, MAX_ITEMS_PER_FEED)
    .each((_, element) => {
      const item = $(element);
      const field = (...names: string[]) => {
        for (const name of names) {
          const value = item.children(name).first().text().trim();
          if (value) return value;
        }
        return '';
      };
      const atomLink = item.children('link[rel="alternate"], link:not([rel])').first().attr('href') ?? '';
      const link = unwrapRedirect(atomLink || field('link', 'guid'));
      if (!/^https?:\/\//i.test(link)) return;
      const title = plainText(field('title'));
      const body = plainText(field('description', 'summary', 'content', 'content\\:encoded'));
      const published = field('pubDate', 'published', 'updated', 'dc\\:date');
      const date = published ? new Date(published) : null;
      items.push({
        source: 'feeds',
        url: link,
        title,
        snippet: body,
        author: plainText(item.children('author').first().children('name').text() || field('author', 'dc\\:creator')),
        domain: hostOf(link).replace(/^www\./, ''),
        language: '',
        publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
        reach: null,
        hasLink: null,
        text: `${title} ${body}`,
      });
    });
  return items;
}

/** Google Alerts and Google News wrap links as google.com/url?url=<real>; return the real one. */
function unwrapRedirect(link: string): string {
  try {
    const url = new URL(link);
    if (/(^|\.)google\.[a-z.]+$/.test(url.hostname) && url.pathname === '/url') return url.searchParams.get('url') ?? url.searchParams.get('q') ?? link;
  } catch {
    return link;
  }
  return link;
}
