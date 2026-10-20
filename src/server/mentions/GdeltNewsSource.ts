import 'server-only';
import { z } from 'zod';
import { fetchJson, hostOf, SourceUnavailableError, type FoundMention, type MentionSearch, type MentionSourceAdapter } from './MentionSourceAdapter';

const API = 'https://api.gdeltproject.org/api/v2/doc/doc';
/** GDELT asks for at most one request every five seconds. */
const MIN_INTERVAL_MS = 6_000;
const MAX_RECORDS = 75;
/** The DOC API searches the last three months. */
const MAX_LOOKBACK_MS = 85 * 86_400_000;

const responseSchema = z.object({
  articles: z
    .array(
      z.object({
        url: z.string(),
        title: z.string().default(''),
        seendate: z.string().default(''),
        domain: z.string().default(''),
        language: z.string().default(''),
      }),
    )
    .default([]),
});

/**
 * Worldwide online news through the GDELT Project's free DOC API, which matches phrases exactly
 * in the full article text. Requests are spaced out across the whole worker, as GDELT asks.
 */
export class GdeltNewsSource implements MentionSourceAdapter {
  readonly source = 'news' as const;
  readonly matchesExactly = true;
  private static nextSlot = 0;

  constructor(
    private readonly fetcher: typeof fetchJson = fetchJson,
    private readonly minIntervalMs = MIN_INTERVAL_MS,
  ) {}

  async search(search: MentionSearch): Promise<FoundMention[]> {
    await this.waitForSlot(search.signal);
    const since = new Date(Math.max(search.since.getTime(), Date.now() - MAX_LOOKBACK_MS));
    const params = new URLSearchParams({
      query: GdeltNewsSource.expression(search),
      mode: 'artlist',
      format: 'json',
      sort: 'datedesc',
      maxrecords: String(MAX_RECORDS),
      startdatetime: gdeltDate(since),
    });
    const parsed = responseSchema.safeParse(await this.fetcher(`${API}?${params}`, search.signal));
    if (!parsed.success) throw new SourceUnavailableError('The news search returned something unexpected.');
    return parsed.data.articles
      .filter((article) => /^https?:\/\//.test(article.url))
      .map((article) => ({
        source: this.source,
        url: article.url,
        title: article.title,
        snippet: '',
        author: '',
        domain: (article.domain || hostOf(article.url)).toLowerCase(),
        language: article.language,
        publishedAt: parseSeenDate(article.seendate),
        reach: null,
        hasLink: null,
        text: article.title,
      }));
  }

  /** `("halcyon health" OR halcyon) (clinic OR therapy) -"halcyon days"` — GDELT's query syntax. */
  static expression(search: Pick<MentionSearch, 'terms' | 'contextTerms' | 'excludedTerms'>): string {
    const group = (terms: readonly string[]) => (terms.length > 1 ? `(${terms.map(quoted).join(' OR ')})` : quoted(terms[0]));
    const parts = [group(search.terms)];
    if (search.contextTerms.length) parts.push(group(search.contextTerms));
    for (const excluded of search.excludedTerms) parts.push(`-${quoted(excluded)}`);
    return parts.join(' ');
  }

  /** One request at a time per worker process, at least minIntervalMs apart. */
  private async waitForSlot(signal: AbortSignal): Promise<void> {
    const now = Date.now();
    const slot = Math.max(now, GdeltNewsSource.nextSlot);
    GdeltNewsSource.nextSlot = slot + this.minIntervalMs;
    if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now));
    signal.throwIfAborted();
  }
}

/** Phrases (and words with punctuation) in quotes; GDELT drops quotes inside terms. */
function quoted(term: string): string {
  const clean = term.replace(/"/g, '').trim();
  return /^[\p{L}\p{N}]+$/u.test(clean) ? clean.toLowerCase() : `"${clean.toLowerCase()}"`;
}

/** 2026-10-20T09:45:00Z → "20261020094500". */
function gdeltDate(date: Date): string {
  return date.toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** "20261020T094500Z" → ISO. */
function parseSeenDate(seen: string): string | null {
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(seen);
  return match ? `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}Z` : null;
}
