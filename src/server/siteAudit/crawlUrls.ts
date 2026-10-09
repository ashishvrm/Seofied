import 'server-only';
import { matchesUrlPattern, type SiteAuditSettings } from '@/domain/siteAudit/auditSettings';

/** One spelling per page: no fragment, lowercase host, no default port. Query strings are kept (they can be different pages). */
export function normalizeCrawlUrl(rawUrl: string): string {
  const url = new URL(rawUrl);
  url.hash = '';
  url.hostname = url.hostname.toLowerCase();
  if ((url.protocol === 'https:' && url.port === '443') || (url.protocol === 'http:' && url.port === '80')) url.port = '';
  return url.toString();
}

/** The site's own pages: same host as the start URL (optionally its subdomains), filtered by include/exclude patterns. */
export class CrawlScope {
  private readonly rootHost: string;

  constructor(private readonly settings: Pick<SiteAuditSettings, 'startUrl' | 'includeSubdomains' | 'includePatterns' | 'excludePatterns'>) {
    this.rootHost = new URL(settings.startUrl).hostname.toLowerCase().replace(/^www\./, '');
  }

  /** Belongs to the client's site (internal link), regardless of patterns. */
  isInternal(url: string): boolean {
    try {
      const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
      return host === this.rootHost || (this.settings.includeSubdomains && host.endsWith(`.${this.rootHost}`));
    } catch {
      return false;
    }
  }

  /** Internal and allowed by the include/exclude patterns, so the crawler should visit it. */
  shouldCrawl(url: string): boolean {
    if (!this.isInternal(url)) return false;
    if (this.settings.excludePatterns.some((pattern) => matchesUrlPattern(url, pattern))) return false;
    if (!this.settings.includePatterns.length || url === normalizeCrawlUrl(this.settings.startUrl)) return true;
    return this.settings.includePatterns.some((pattern) => matchesUrlPattern(url, pattern));
  }
}
