import { describe, expect, it } from 'vitest';
import { CrawlScope, normalizeCrawlUrl } from './crawlUrls';

describe('normalizeCrawlUrl', () => {
  it('drops fragments and default ports and lower-cases the host, keeping queries', () => {
    expect(normalizeCrawlUrl('HTTPS://Example.COM:443/Path?a=1#top')).toBe('https://example.com/Path?a=1');
    expect(normalizeCrawlUrl('http://example.com:80/')).toBe('http://example.com/');
    expect(normalizeCrawlUrl('http://example.com:8080/')).toBe('http://example.com:8080/');
  });
});

describe('CrawlScope', () => {
  const scope = (overrides: Partial<ConstructorParameters<typeof CrawlScope>[0]> = {}) =>
    new CrawlScope({ startUrl: 'https://www.example.com/', includeSubdomains: false, includePatterns: [], excludePatterns: [], ...overrides });

  it('treats www and the bare host as the same site', () => {
    expect(scope().isInternal('https://example.com/a')).toBe(true);
    expect(scope().isInternal('https://www.example.com/a')).toBe(true);
  });

  it('includes subdomains only when asked, and never look-alike hosts', () => {
    expect(scope().isInternal('https://blog.example.com/')).toBe(false);
    expect(scope({ includeSubdomains: true }).isInternal('https://blog.example.com/')).toBe(true);
    expect(scope({ includeSubdomains: true }).isInternal('https://notexample.com/')).toBe(false);
    expect(scope({ includeSubdomains: true }).isInternal('https://example.com.evil.io/')).toBe(false);
    expect(scope().isInternal('not a url')).toBe(false);
  });

  it('never crawls external links', () => {
    expect(scope().shouldCrawl('https://other.com/')).toBe(false);
  });
});
