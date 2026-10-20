import 'server-only';
import { z } from 'zod';
import {
  fetchJson,
  isClientUrl,
  mentionsClientLink,
  plainText,
  type FoundMention,
  type MentionSearch,
  type MentionSourceAdapter,
} from './MentionSourceAdapter';

const API = 'https://hn.algolia.com/api/v1/search_by_date';
const PER_TERM = 50;

const hitSchema = z.object({
  objectID: z.string(),
  _tags: z.array(z.string()).default([]),
  title: z.string().nullish(),
  story_title: z.string().nullish(),
  url: z.string().nullish(),
  story_text: z.string().nullish(),
  comment_text: z.string().nullish(),
  author: z.string().nullish(),
  points: z.number().nullish(),
  created_at: z.string().nullish(),
});
const responseSchema = z.object({ hits: z.array(z.unknown()) });

/**
 * Hacker News stories and comments through the official Algolia search API (free). Its search is
 * typo-tolerant, so results are re-checked against the query locally.
 */
export class HackerNewsSource implements MentionSourceAdapter {
  readonly source = 'hacker_news' as const;
  readonly matchesExactly = false;

  constructor(private readonly fetcher: typeof fetchJson = fetchJson) {}

  async search(search: MentionSearch): Promise<FoundMention[]> {
    const found = new Map<string, FoundMention>();
    for (const term of search.terms) {
      const params = new URLSearchParams({
        query: term,
        tags: '(story,comment)',
        numericFilters: `created_at_i>${Math.floor(search.since.getTime() / 1000)}`,
        hitsPerPage: String(PER_TERM),
      });
      const response = responseSchema.parse(await this.fetcher(`${API}?${params}`, search.signal));
      for (const raw of response.hits) {
        const hit = hitSchema.safeParse(raw);
        if (!hit.success || found.has(hit.data.objectID)) continue;
        found.set(hit.data.objectID, this.toMention(hit.data, search.clientDomains));
      }
    }
    return [...found.values()];
  }

  private toMention(hit: z.infer<typeof hitSchema>, clientDomains: readonly string[]): FoundMention {
    const isComment = hit._tags.includes('comment');
    const body = plainText(hit.comment_text ?? hit.story_text ?? '');
    const rawBody = hit.comment_text ?? hit.story_text ?? '';
    const title = isComment ? `Comment on “${hit.story_title ?? 'a story'}”` : (hit.title ?? '');
    return {
      source: this.source,
      url: `https://news.ycombinator.com/item?id=${encodeURIComponent(hit.objectID)}`,
      title,
      snippet: body,
      author: hit.author ?? '',
      domain: 'news.ycombinator.com',
      language: '',
      publishedAt: hit.created_at ?? null,
      reach: isComment ? null : (hit.points ?? null),
      hasLink: (hit.url ? isClientUrl(hit.url, clientDomains) : false) || mentionsClientLink(rawBody.replace(/&#x2F;/gi, '/'), clientDomains),
      text: `${isComment ? '' : (hit.title ?? '')} ${body}`,
    };
  }
}
