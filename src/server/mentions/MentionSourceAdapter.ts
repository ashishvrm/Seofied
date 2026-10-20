import 'server-only';
import type { MentionSource } from '@/domain/mentions/mention';

/** A mention as a source found it, before it's saved. */
export type FoundMention = {
  source: MentionSource;
  url: string;
  title: string;
  /** The body text (the handler cuts it to an excerpt around the match). */
  snippet: string;
  author: string;
  domain: string;
  language: string;
  publishedAt: string | null;
  reach: number | null;
  /** Whether it links to the client, when the source's data already says (null: check the page). */
  hasLink: boolean | null;
  /** The text to test against the query (for sources whose own search is fuzzy). */
  text: string;
};

export type MentionSearch = {
  terms: readonly string[];
  contextTerms: readonly string[];
  excludedTerms: readonly string[];
  feedUrls: readonly string[];
  clientDomains: readonly string[];
  since: Date;
  signal: AbortSignal;
};

/** One place mentions come from. */
export interface MentionSourceAdapter {
  readonly source: MentionSource;
  /** True when the source matches terms exactly itself (results aren't re-filtered locally). */
  readonly matchesExactly: boolean;
  search(search: MentionSearch): Promise<FoundMention[]>;
}

/** The source can't be searched right now (rate limit, missing setup); the poll tries again next time. */
export class SourceUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SourceUnavailableError';
  }
}

export const MENTION_USER_AGENT = 'Mozilla/5.0 (compatible; SeofiedBot/1.0; mention monitoring)';
const REQUEST_TIMEOUT_MS = 20_000;

/** GETs JSON from a fixed public API, with a timeout and the poll's cancellation. */
export async function fetchJson(url: string, signal: AbortSignal, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
    headers: { 'user-agent': MENTION_USER_AGENT, accept: 'application/json', ...init.headers },
  });
  const body = await response.text();
  if (response.status === 429) throw new SourceUnavailableError('The source is rate-limiting requests.');
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).host}`);
  try {
    return JSON.parse(body);
  } catch {
    throw new SourceUnavailableError(`${new URL(url).host} didn’t return data (${body.slice(0, 80).trim() || 'empty reply'}).`);
  }
}

/** Plain text from a fragment of HTML: tags removed, common entities decoded, whitespace collapsed. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|nbsp|#39);/gi, (entity, code: string) => decodeEntity(code) ?? entity)
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeEntity(code: string): string | null {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
  const lower = code.toLowerCase();
  if (named[lower]) return named[lower];
  const number = lower.startsWith('#x') ? parseInt(lower.slice(2), 16) : lower.startsWith('#') ? parseInt(lower.slice(1), 10) : NaN;
  return Number.isFinite(number) && number > 0 && number < 0x110000 ? String.fromCodePoint(number) : null;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

/** Whether a URL is on one of the client's domains (or their subdomains). */
export function isClientUrl(url: string, clientDomains: readonly string[]): boolean {
  const host = hostOf(url).replace(/^www\./, '');
  return (
    host !== '' &&
    clientDomains.some((domain) => {
      const own = domain.toLowerCase().replace(/^www\./, '');
      return host === own || host.endsWith(`.${own}`);
    })
  );
}

/** Whether a fragment of text or HTML contains a link to the client. */
export function mentionsClientLink(text: string, clientDomains: readonly string[]): boolean {
  return [...text.matchAll(/https?:\/\/[^\s"'<>)]+/gi)].some((match) => isClientUrl(match[0], clientDomains));
}
