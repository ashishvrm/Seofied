import { describe, expect, it } from 'vitest';
import { PageAnalyzer } from './PageAnalyzer';

const analyze = (html: string, url = 'https://example.com/page', xRobotsTag = '') => new PageAnalyzer().analyze(html, url, { xRobotsTag });

const PAGE = `<!doctype html><html lang="en"><head>
  <title> Roof repair in Austin </title>
  <meta name="description" content=" Fast roof repair. ">
  <meta name="viewport" content="width=device-width">
  <link rel="canonical" href="/page#top">
  <link rel="alternate" hreflang="en-us" href="/us"><link rel="alternate" hreflang="english" href="/x">
  <meta property="og:title" content="Roof"><meta property="og:image" content="/og.png">
  <script type="application/ld+json">{"@type":"LocalBusiness"}</script>
  <script type="application/ld+json">{broken</script>
  <link rel="stylesheet" href="http://cdn.example.com/a.css">
</head><body>
  <h1>Roof   repair</h1><h1>Second</h1>
  <p>We fix roofs fast.</p>
  <script>var hidden = "not text";</script><style>.x{}</style>
  <a href="/about">About</a><a href="/about#team" rel="nofollow">Team</a><a href="/about" rel="nofollow">Again</a>
  <a href="mailto:a@b.c">Mail</a><a href="tel:123">Call</a><a href="#top">Top</a><a href="javascript:void(0)">JS</a>
  <a href="https://Other.COM:443/x" rel="NOFOLLOW">Other</a>
  <img src="/a.png" alt=""><img src="/b.png"><img src="http://cdn.example.com/c.png" alt="c">
</body></html>`;

describe('PageAnalyzer', () => {
  const facts = analyze(PAGE);

  it('reads titles, descriptions, headings and language', () => {
    expect(facts.title).toBe('Roof repair in Austin');
    expect(facts.titleCount).toBe(1);
    expect(facts.metaDescription).toBe('Fast roof repair.');
    expect(facts.h1s).toEqual(['Roof repair', 'Second']);
    expect(facts.htmlLang).toBe('en');
    expect(facts.hasViewport).toBe(true);
  });

  it('counts only visible words, never gluing adjacent elements together', () => {
    // Roof repair · Second · We fix roofs fast. · About Team Again Mail Call Top JS Other
    expect(facts.wordCount).toBe(15);
    expect(analyze('<body><h1>Roof</h1><p>Repair</p><nav><a>One</a><a>Two</a></nav></body>').wordCount).toBe(4);
    expect(analyze('<body><p>Re<b>pair</b></p></body>').wordCount).toBe(1);
    expect(facts.contentHash).toMatch(/^[0-9a-f]{40}$/);
  });

  it('resolves and normalizes the canonical', () => {
    expect(facts.canonicalUrl).toBe('https://example.com/page');
  });

  it('collects page links once each, nofollow only when every link to it is nofollow', () => {
    expect(facts.links).toEqual([
      { url: 'https://example.com/about', isNofollow: false },
      { url: 'https://other.com/x', isNofollow: true },
    ]);
  });

  it('flags images without alt (an empty alt is fine) and insecure resources on https pages', () => {
    expect(facts.images.filter((image) => !image.hasAlt).map((image) => image.url)).toEqual(['https://example.com/b.png']);
    expect(facts.insecureResources.sort()).toEqual(['http://cdn.example.com/a.css', 'http://cdn.example.com/c.png']);
    expect(analyze(PAGE, 'http://example.com/page').insecureResources).toEqual([]);
  });

  it('reads structured data, Open Graph and hreflang', () => {
    expect(facts.hasStructuredData).toBe(true);
    expect(facts.invalidJsonLdBlocks).toBe(1);
    expect(facts.hasOpenGraph).toBe(true);
    expect(facts.hreflangValues).toEqual(['en-us', 'english']);
    expect(PageAnalyzer.isValidHreflang('en-us')).toBe(true);
    expect(PageAnalyzer.isValidHreflang('x-default')).toBe(true);
    expect(PageAnalyzer.isValidHreflang('english')).toBe(false);
  });

  it('detects noindex from meta tags or the X-Robots-Tag header', () => {
    expect(facts.isNoindex).toBe(false);
    expect(analyze('<meta name="ROBOTS" content="noindex,follow">').isNoindex).toBe(true);
    expect(analyze('<meta name="googlebot" content="noindex">').isNoindex).toBe(true);
    expect(analyze('<p>x</p>', 'https://example.com/', 'noindex').isNoindex).toBe(true);
  });

  it('resolves links against <base href>', () => {
    expect(analyze('<base href="https://example.com/docs/"><a href="intro">x</a>').links[0].url).toBe('https://example.com/docs/intro');
  });

  it('copes with an empty document', () => {
    const empty = analyze('');
    expect(empty).toMatchObject({ title: '', wordCount: 0, links: [], h1s: [], hasViewport: false, isNoindex: false });
  });
});
