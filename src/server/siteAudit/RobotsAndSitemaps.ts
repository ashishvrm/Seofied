import 'server-only';
import robotsParser from 'robots-parser';
import type { Logger } from '@/server/logging';
import { normalizeCrawlUrl } from './crawlUrls';
import type { SafeHttpClient } from './SafeHttpClient';

const MAX_SITEMAP_FILES = 20;
const MAX_SITEMAP_URLS = 20_000;
const LOC_PATTERN = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;

type RobotsRules = ReturnType<typeof robotsParser>;

/** The site's robots.txt rules and every URL its XML sitemaps list. */
export class RobotsAndSitemaps {
  private constructor(
    private readonly rules: RobotsRules | null,
    readonly hasRobotsTxt: boolean,
    readonly sitemapUrls: ReadonlySet<string>,
    readonly hasSitemap: boolean,
  ) {}

  static async load(origin: string, http: SafeHttpClient, userAgent: string, log: Logger): Promise<RobotsAndSitemaps> {
    const robotsUrl = `${origin}/robots.txt`;
    let rules: RobotsRules | null = null;
    let hasRobotsTxt = false;
    try {
      const response = await http.request(robotsUrl, { method: 'GET', userAgent, readBody: true, maxBytes: 512 * 1024 });
      if (response.statusCode === 200 && response.body !== null) {
        hasRobotsTxt = true;
        rules = robotsParser(robotsUrl, response.body);
      }
    } catch (error) {
      log.info('robots.txt could not be read', { origin, reason: error instanceof Error ? error.message : 'unknown' });
    }

    const declared = rules?.getSitemaps() ?? [];
    const sitemapFiles = declared.length ? declared : [`${origin}/sitemap.xml`];
    const sitemapUrls = await RobotsAndSitemaps.readSitemaps(sitemapFiles, http, userAgent, log);
    return new RobotsAndSitemaps(rules, hasRobotsTxt, sitemapUrls.urls, sitemapUrls.foundAny);
  }

  isAllowed(url: string, robotsAgent: string): boolean {
    return this.rules?.isAllowed(url, robotsAgent) ?? true;
  }

  /** Follows sitemap indexes breadth-first, up to a sane number of files and URLs. */
  private static async readSitemaps(start: string[], http: SafeHttpClient, userAgent: string, log: Logger) {
    const queue = [...start];
    const visited = new Set<string>();
    const urls = new Set<string>();
    let foundAny = false;
    while (queue.length && visited.size < MAX_SITEMAP_FILES && urls.size < MAX_SITEMAP_URLS) {
      const file = queue.shift() as string;
      if (visited.has(file)) continue;
      visited.add(file);
      try {
        const response = await http.request(file, { method: 'GET', userAgent, readBody: true, maxBytes: 20 * 1024 * 1024 });
        if (response.statusCode !== 200 || !response.body || !/<(urlset|sitemapindex)/i.test(response.body)) continue;
        foundAny = true;
        const locations = [...response.body.matchAll(LOC_PATTERN)].map((match) => decodeXml(match[1]));
        if (/<sitemapindex/i.test(response.body)) queue.push(...locations);
        else for (const location of locations) if (urls.size < MAX_SITEMAP_URLS) urls.add(safeNormalize(location));
      } catch (error) {
        log.info('A sitemap could not be read', { file, reason: error instanceof Error ? error.message : 'unknown' });
      }
    }
    urls.delete('');
    return { urls, foundAny };
  }
}

function decodeXml(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function safeNormalize(url: string): string {
  try {
    return normalizeCrawlUrl(url);
  } catch {
    return '';
  }
}
