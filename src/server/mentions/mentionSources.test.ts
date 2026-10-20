import { describe, expect, it, vi } from 'vitest';
import type { HttpResponse, SafeHttpClient } from '@/server/siteAudit/SafeHttpClient';
import { BlueskySource } from './BlueskySource';
import { FeedSource, parseFeed } from './FeedSource';
import { GdeltNewsSource } from './GdeltNewsSource';
import { HackerNewsSource } from './HackerNewsSource';
import { MentionLinkChecker } from './MentionLinkChecker';
import { fetchJson, isClientUrl, mentionsClientLink, plainText, SourceUnavailableError, type FoundMention, type MentionSearch } from './MentionSourceAdapter';

const search = (overrides: Partial<MentionSearch> = {}): MentionSearch => ({
  terms: ['Halcyon Health'],
  contextTerms: [],
  excludedTerms: [],
  feedUrls: [],
  clientDomains: ['halcyon.example'],
  since: new Date('2026-10-13T00:00:00Z'),
  signal: new AbortController().signal,
  ...overrides,
});

const response = (body: string | null, statusCode = 200, headers: Record<string, string> = {}): HttpResponse => ({
  url: '',
  statusCode,
  headers,
  responseMs: 10,
  body,
  transferBytes: 0,
  decodedBytes: 0,
});

describe('helpers', () => {
  it('recognises the client’s URLs and links in text', () => {
    expect(isClientUrl('https://www.halcyon.example/x', ['halcyon.example'])).toBe(true);
    expect(isClientUrl('https://shop.halcyon.example', ['halcyon.example'])).toBe(true);
    expect(isClientUrl('https://halcyon.example.evil.com', ['halcyon.example'])).toBe(false);
    expect(mentionsClientLink('see <a href="https://halcyon.example/a">here</a>', ['halcyon.example'])).toBe(true);
    expect(plainText('<p>Fish &amp; chips&#x27; &#8212; <b>yes</b></p>')).toBe("Fish & chips' — yes");
  });
});

describe('GdeltNewsSource', () => {
  it('builds GDELT’s query syntax', () => {
    expect(GdeltNewsSource.expression({ terms: ['Halcyon Health', 'Halcyon'], contextTerms: ['clinic'], excludedTerms: ['halcyon days'] })).toBe(
      '("halcyon health" OR halcyon) clinic -"halcyon days"',
    );
    expect(GdeltNewsSource.expression({ terms: ['Seofied'], contextTerms: [], excludedTerms: [] })).toBe('seofied');
  });

  it('maps articles and explains a non-JSON reply', async () => {
    const fetcher = vi.fn<typeof fetchJson>(async () => ({
      articles: [{ url: 'https://news.example/a', title: 'Halcyon Health opens', seendate: '20261020T094500Z', domain: 'news.example', language: 'English' }],
    }));
    const [article] = await new GdeltNewsSource(fetcher, 0).search(search());
    expect(article).toMatchObject({ source: 'news', url: 'https://news.example/a', publishedAt: '2026-10-20T09:45:00Z', hasLink: null });
    expect(String(fetcher.mock.calls[0][0])).toContain('query=%22halcyon+health%22');
    await expect(new GdeltNewsSource(async () => ({ unexpected: 1 }) as never, 0).search(search())).resolves.toEqual([]);
  });

  it('spaces requests out, as GDELT asks', async () => {
    const source = new GdeltNewsSource(async () => ({ articles: [] }), 40);
    const startedAt = Date.now();
    await Promise.all([source.search(search()), source.search(search()), source.search(search())]);
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(75);
  });
});

describe('HackerNewsSource', () => {
  it('maps stories and comments, with points and links to the client', async () => {
    const fetcher = vi.fn<typeof fetchJson>(async () => ({
      hits: [
        {
          objectID: '1',
          _tags: ['story'],
          title: 'Halcyon Health raises',
          url: 'https://halcyon.example/news',
          author: 'pg',
          points: 120,
          created_at: '2026-10-19T10:00:00Z',
        },
        {
          objectID: '2',
          _tags: ['comment'],
          story_title: 'Clinics',
          comment_text: 'I like <i>Halcyon Health</i> &#x2F; see https:&#x2F;&#x2F;halcyon.example',
          author: 'dang',
        },
        { objectID: '2', _tags: ['comment'] },
        { broken: true },
      ],
    }));
    const found = await new HackerNewsSource(fetcher).search(search());
    expect(found).toHaveLength(2);
    expect(found[0]).toMatchObject({ url: 'https://news.ycombinator.com/item?id=1', reach: 120, hasLink: true });
    expect(found[1]).toMatchObject({
      title: 'Comment on “Clinics”',
      snippet: 'I like Halcyon Health / see https://halcyon.example',
      hasLink: true,
      reach: null,
    });
    expect(String(fetcher.mock.calls[0][0])).toContain(`created_at_i%3E${Date.parse('2026-10-13T00:00:00Z') / 1000}`);
  });
});

describe('BlueskySource', () => {
  it('needs an app password', async () => {
    await expect(new BlueskySource(null).search(search())).rejects.toBeInstanceOf(SourceUnavailableError);
  });

  it('signs in once and maps posts to their web addresses', async () => {
    const fetcher = vi.fn<typeof fetchJson>(async (url) =>
      url.includes('createSession')
        ? { accessJwt: 'jwt' }
        : {
            posts: [
              {
                uri: 'at://did:plc:abc/app.bsky.feed.post/3k2',
                author: { handle: 'jane.bsky.social', displayName: 'Jane' },
                record: { text: 'Halcyon Health was great', createdAt: '2026-10-19T08:00:00Z', embed: { external: { uri: 'https://halcyon.example' } } },
                likeCount: 4,
                repostCount: 1,
              },
            ],
          },
    );
    const source = new BlueskySource({ identifier: 'agency.bsky.social', appPassword: 'abcd-efgh' }, fetcher);
    const [post] = await source.search(search({ terms: ['Halcyon Health', 'Halcyon'] }));
    expect(post).toMatchObject({ url: 'https://bsky.app/profile/jane.bsky.social/post/3k2', author: '@jane.bsky.social', reach: 5, hasLink: true });
    expect(fetcher.mock.calls.filter(([url]) => String(url).includes('createSession'))).toHaveLength(1);
    expect(fetcher.mock.calls[1][2]).toMatchObject({ headers: { authorization: 'Bearer jwt' } });
  });
});

describe('FeedSource', () => {
  it('reads RSS, Atom and Google Alerts feeds', () => {
    const rss = `<rss><channel><item><title>Halcyon &lt;b&gt;Health&lt;/b&gt;</title><link>https://blog.example/a</link><description>A &lt;p&gt;post&lt;/p&gt;</description><pubDate>Mon, 19 Oct 2026 10:00:00 GMT</pubDate></item></channel></rss>`;
    expect(parseFeed(rss)[0]).toMatchObject({
      url: 'https://blog.example/a',
      title: 'Halcyon Health',
      snippet: 'A post',
      publishedAt: '2026-10-19T10:00:00.000Z',
    });
    const alerts = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title type="html">&lt;b&gt;Halcyon Health&lt;/b&gt; opens</title><link href="https://www.google.com/url?rct=j&amp;sa=t&amp;url=https://news.example/story&amp;ct=ga"/><published>2026-10-19T10:00:00Z</published><content type="html">Halcyon Health opened a clinic</content><author><name>Reporter</name></author></entry></feed>`;
    expect(parseFeed(alerts)[0]).toMatchObject({
      url: 'https://news.example/story',
      domain: 'news.example',
      title: 'Halcyon Health opens',
      author: 'Reporter',
    });
    expect(parseFeed('<rss><channel><item><title>No link</title></item></channel></rss>')).toEqual([]);
  });

  it('keeps items since the last poll and reports unreadable feeds', async () => {
    const xml = `<rss><channel>
      <item><title>New</title><link>https://a.example/new</link><pubDate>Mon, 19 Oct 2026 10:00:00 GMT</pubDate></item>
      <item><title>Old</title><link>https://a.example/old</link><pubDate>Mon, 05 Oct 2026 10:00:00 GMT</pubDate></item>
    </channel></rss>`;
    const http = { request: vi.fn(async () => response(xml)) } as unknown as SafeHttpClient;
    expect((await new FeedSource(http).search(search({ feedUrls: ['https://a.example/feed'] }))).map((item) => item.title)).toEqual(['New']);
    const failing = { request: vi.fn(async () => response(null, 404)) } as unknown as SafeHttpClient;
    await expect(new FeedSource(failing).search(search({ feedUrls: ['https://a.example/feed'] }))).rejects.toThrow(/No feed could be read/);
  });
});

describe('MentionLinkChecker', () => {
  const found = (url: string, hasLink: boolean | null = null): FoundMention => ({
    source: 'news',
    url,
    title: '',
    snippet: '',
    author: '',
    domain: '',
    language: '',
    publishedAt: null,
    reach: null,
    hasLink,
    text: '',
  });

  it('opens pages (following redirects) to see whether they link to the client', async () => {
    const pages: Record<string, HttpResponse> = {
      'https://a.example/linked': response('<a href="https://www.halcyon.example/">Halcyon</a>'),
      'https://a.example/unlinked': response('<a href="/about">About</a> Halcyon Health'),
      'https://a.example/moved': response(null, 301, { location: '/linked' }),
      'https://a.example/broken': response(null, 500),
    };
    const http = { request: vi.fn(async (url: string) => pages[url] ?? response(null, 404)) } as unknown as SafeHttpClient;
    const mentions = [
      found('https://a.example/linked'),
      found('https://a.example/unlinked'),
      found('https://a.example/moved'),
      found('https://a.example/broken'),
      found('https://x', true),
    ];
    await new MentionLinkChecker(http).check(mentions, ['halcyon.example'], new AbortController().signal);
    expect(mentions.map((mention) => mention.hasLink)).toEqual([true, false, true, null, true]);
  });
});
