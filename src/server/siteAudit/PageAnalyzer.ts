import 'server-only';
import { createHash } from 'node:crypto';
import * as cheerio from 'cheerio';
import { normalizeCrawlUrl } from './crawlUrls';

export type PageLink = { url: string; isNofollow: boolean };

/** What the audit needs from one HTML page. */
export type PageFacts = {
  title: string;
  titleCount: number;
  metaDescription: string;
  h1s: string[];
  wordCount: number;
  /** Hash of the visible text, to spot duplicate pages. */
  contentHash: string;
  canonicalUrl: string;
  isNoindex: boolean;
  links: PageLink[];
  images: { url: string; hasAlt: boolean }[];
  hasViewport: boolean;
  htmlLang: string;
  hreflangValues: string[];
  /** http:// scripts, styles, images and frames on an https page. */
  insecureResources: string[];
  hasStructuredData: boolean;
  invalidJsonLdBlocks: number;
  hasOpenGraph: boolean;
};

const HREFLANG_PATTERN = /^(x-default|[a-z]{2,3}(-[a-z0-9]{2,8})?)$/i;
const NON_PAGE_SCHEMES = /^(mailto|tel|javascript|data|sms|ftp):/i;
/** Elements whose text never runs into the next element's ("<h1>Roof</h1><p>Repair" is two words, not "RoofRepair"). */
const WORD_BREAKING_ELEMENTS =
  'address, article, aside, blockquote, br, button, dd, div, dl, dt, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, label, li, main, nav, ol, option, p, pre, section, table, td, th, tr, ul, a';

/** Reads an HTML page into the facts the checks look at. */
export class PageAnalyzer {
  analyze(html: string, pageUrl: string, headers: { xRobotsTag: string }): PageFacts {
    const $ = cheerio.load(html);
    const base = this.baseUrl($, pageUrl);
    const robotsMeta = $('meta[name="robots" i], meta[name="googlebot" i]')
      .map((_, element) => $(element).attr('content') ?? '')
      .get()
      .join(',');

    const images = $('img[src]')
      .map((_, element) => ({ url: this.resolve($(element).attr('src') ?? '', base), hasAlt: $(element).attr('alt') !== undefined }))
      .get()
      .filter((image): image is { url: string; hasAlt: boolean } => Boolean(image.url));

    const jsonLdBlocks = $('script[type="application/ld+json"]')
      .map((_, element) => $(element).text())
      .get();
    const invalidJsonLdBlocks = jsonLdBlocks.filter((block) => !isValidJson(block)).length;

    const text = this.visibleText($);
    return {
      title: $('head title').first().text().trim() || $('title').first().text().trim(),
      titleCount: $('title').length,
      metaDescription: ($('meta[name="description" i]').attr('content') ?? '').trim(),
      h1s: $('h1')
        .map((_, element) => $(element).text().replace(/\s+/g, ' ').trim())
        .get(),
      wordCount: text ? text.split(' ').length : 0,
      contentHash: createHash('sha1').update(text.toLowerCase()).digest('hex'),
      canonicalUrl: this.resolve($('link[rel="canonical" i]').attr('href') ?? '', base),
      isNoindex: /noindex/i.test(robotsMeta) || /noindex/i.test(headers.xRobotsTag),
      links: this.links($, base),
      images,
      hasViewport: $('meta[name="viewport" i]').length > 0,
      htmlLang: ($('html').attr('lang') ?? '').trim(),
      hreflangValues: $('link[rel="alternate" i][hreflang]')
        .map((_, element) => ($(element).attr('hreflang') ?? '').trim())
        .get(),
      insecureResources: pageUrl.startsWith('https:') ? this.insecureResources($, base) : [],
      hasStructuredData: jsonLdBlocks.length > 0 || $('[itemscope]').length > 0,
      invalidJsonLdBlocks,
      hasOpenGraph: $('meta[property="og:title" i]').length > 0 && $('meta[property="og:image" i]').length > 0,
    };
  }

  static isValidHreflang(value: string): boolean {
    return HREFLANG_PATTERN.test(value);
  }

  private links($: cheerio.CheerioAPI, base: string): PageLink[] {
    const links = new Map<string, PageLink>();
    $('a[href]').each((_, element) => {
      const href = $(element).attr('href') ?? '';
      if (!href || href.startsWith('#') || NON_PAGE_SCHEMES.test(href)) return;
      const url = this.resolve(href, base);
      if (!url) return;
      const isNofollow = /nofollow/i.test($(element).attr('rel') ?? '');
      const existing = links.get(url);
      links.set(url, { url, isNofollow: existing ? existing.isNofollow && isNofollow : isNofollow });
    });
    return [...links.values()];
  }

  private insecureResources($: cheerio.CheerioAPI, base: string): string[] {
    const sources = $('script[src], img[src], iframe[src], link[rel="stylesheet" i][href], video[src], audio[src], source[src]')
      .map((_, element) => $(element).attr('src') ?? $(element).attr('href') ?? '')
      .get();
    return [...new Set(sources.map((source) => this.resolve(source, base)).filter((url) => url.startsWith('http:')))];
  }

  private visibleText($: cheerio.CheerioAPI): string {
    const body = $('body').clone();
    body.find('script, style, noscript, template, svg, iframe').remove();
    body.find(WORD_BREAKING_ELEMENTS).after(' ');
    return body.text().replace(/\s+/g, ' ').trim();
  }

  private baseUrl($: cheerio.CheerioAPI, pageUrl: string): string {
    const declared = $('base[href]').attr('href');
    if (!declared) return pageUrl;
    try {
      return new URL(declared, pageUrl).toString();
    } catch {
      return pageUrl;
    }
  }

  /** An absolute, normalized URL, or '' when the reference can't be resolved. */
  private resolve(reference: string, base: string): string {
    if (!reference.trim()) return '';
    try {
      return normalizeCrawlUrl(new URL(reference.trim(), base).toString());
    } catch {
      return '';
    }
  }
}

function isValidJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
