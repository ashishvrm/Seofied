import 'server-only';
import { load } from 'cheerio';
import type { SafeHttpClient } from '@/server/siteAudit/SafeHttpClient';
import { isClientUrl, MENTION_USER_AGENT, type FoundMention } from './MentionSourceAdapter';

const MAX_PAGES_PER_POLL = 25;
const CONCURRENCY = 3;
const MAX_REDIRECTS = 3;

/**
 * Opens mentioning pages (public addresses only) to see whether they link to the client — an
 * unlinked mention is an easy link request. Pages that can't be read stay "unknown".
 */
export class MentionLinkChecker {
  constructor(private readonly http: SafeHttpClient) {}

  async check(mentions: FoundMention[], clientDomains: readonly string[], signal: AbortSignal): Promise<void> {
    if (!clientDomains.length) return;
    const pending = mentions.filter((mention) => mention.hasLink === null).slice(0, MAX_PAGES_PER_POLL);
    const workers = Array.from({ length: CONCURRENCY }, async () => {
      for (let mention = pending.shift(); mention; mention = pending.shift()) {
        signal.throwIfAborted();
        mention.hasLink = await this.linksToClient(mention.url, clientDomains);
      }
    });
    await Promise.all(workers);
  }

  private async linksToClient(url: string, clientDomains: readonly string[]): Promise<boolean | null> {
    try {
      let pageUrl = url;
      let response = await this.http.request(pageUrl, { method: 'GET', userAgent: MENTION_USER_AGENT, readBody: true, timeoutMs: 15_000 });
      for (let hops = 0; hops < MAX_REDIRECTS && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location; hops += 1) {
        pageUrl = new URL(response.headers.location, pageUrl).toString();
        response = await this.http.request(pageUrl, { method: 'GET', userAgent: MENTION_USER_AGENT, readBody: true, timeoutMs: 15_000 });
      }
      if (response.statusCode !== 200 || response.body === null) return null;
      const $ = load(response.body);
      return $('a[href]')
        .toArray()
        .some((anchor) => {
          const href = $(anchor).attr('href') ?? '';
          try {
            return isClientUrl(new URL(href, pageUrl).toString(), clientDomains);
          } catch {
            return false;
          }
        });
    } catch {
      return null;
    }
  }
}
