export const CRAWLER_GROUPS = ['search', 'ai', 'seo'] as const;
export type CrawlerGroup = (typeof CRAWLER_GROUPS)[number];

export type Crawler = {
  key: string;
  label: string;
  group: CrawlerGroup;
  /** What it does, for people reading the report. */
  purpose: string;
  pattern: RegExp;
  /**
   * Host-name suffixes its operator documents for reverse DNS. A request claiming to be this
   * crawler from an address that doesn't resolve to one of them (and back) is an impostor.
   * Empty when the operator publishes no DNS proof.
   */
  verifiedBy: readonly string[];
};

const GOOGLE_HOSTS = ['googlebot.com', 'google.com', 'googleusercontent.com'];

/**
 * The crawlers worth telling apart, most specific first (the first match wins). Verification
 * domains are the ones each operator documents for reverse-DNS checks.
 */
export const CRAWLERS: readonly Crawler[] = [
  { key: 'googlebot', label: 'Googlebot', group: 'search', purpose: 'Crawls pages for Google Search', pattern: /Googlebot/i, verifiedBy: GOOGLE_HOSTS },
  {
    key: 'google_other',
    label: 'Other Google crawlers',
    group: 'search',
    purpose: 'Ads, Shopping, Search Console tests and other Google fetchers',
    pattern:
      /Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Mediapartners-Google|APIs-Google|FeedFetcher-Google|Google-Read-Aloud|Google-Site-Verification/i,
    verifiedBy: GOOGLE_HOSTS,
  },
  {
    key: 'bingbot',
    label: 'Bingbot',
    group: 'search',
    purpose: 'Crawls pages for Bing (and Copilot, DuckDuckGo results)',
    pattern: /bingbot|BingPreview|msnbot|adidxbot/i,
    verifiedBy: ['search.msn.com'],
  },
  {
    key: 'applebot',
    label: 'Applebot',
    group: 'search',
    purpose: 'Siri, Spotlight and Apple Intelligence',
    pattern: /Applebot/i,
    verifiedBy: ['applebot.apple.com'],
  },
  {
    key: 'yandexbot',
    label: 'YandexBot',
    group: 'search',
    purpose: 'Crawls pages for Yandex',
    pattern: /YandexBot|YandexImages|YandexMobileBot/i,
    verifiedBy: ['yandex.ru', 'yandex.net', 'yandex.com'],
  },
  {
    key: 'baiduspider',
    label: 'Baiduspider',
    group: 'search',
    purpose: 'Crawls pages for Baidu',
    pattern: /Baiduspider/i,
    verifiedBy: ['baidu.com', 'baidu.jp'],
  },
  { key: 'duckduckbot', label: 'DuckDuckBot', group: 'search', purpose: 'Crawls pages for DuckDuckGo', pattern: /DuckDuckBot/i, verifiedBy: [] },

  { key: 'oai_searchbot', label: 'OAI-SearchBot', group: 'ai', purpose: 'Indexes pages for ChatGPT search answers', pattern: /OAI-SearchBot/i, verifiedBy: [] },
  {
    key: 'chatgpt_user',
    label: 'ChatGPT-User',
    group: 'ai',
    purpose: 'Fetches a page when a ChatGPT user asks about it',
    pattern: /ChatGPT-User/i,
    verifiedBy: [],
  },
  { key: 'gptbot', label: 'GPTBot', group: 'ai', purpose: 'Collects pages to train OpenAI models', pattern: /GPTBot/i, verifiedBy: [] },
  {
    key: 'claude_searchbot',
    label: 'Claude-SearchBot',
    group: 'ai',
    purpose: 'Indexes pages for Claude’s search answers',
    pattern: /Claude-SearchBot/i,
    verifiedBy: [],
  },
  {
    key: 'claude_user',
    label: 'Claude-User',
    group: 'ai',
    purpose: 'Fetches a page when a Claude user asks about it',
    pattern: /Claude-User/i,
    verifiedBy: [],
  },
  {
    key: 'claudebot',
    label: 'ClaudeBot',
    group: 'ai',
    purpose: 'Collects pages to train Anthropic models',
    pattern: /ClaudeBot|anthropic-ai/i,
    verifiedBy: [],
  },
  {
    key: 'perplexity_user',
    label: 'Perplexity-User',
    group: 'ai',
    purpose: 'Fetches a page when a Perplexity user asks about it',
    pattern: /Perplexity-User/i,
    verifiedBy: [],
  },
  { key: 'perplexitybot', label: 'PerplexityBot', group: 'ai', purpose: 'Indexes pages for Perplexity answers', pattern: /PerplexityBot/i, verifiedBy: [] },
  {
    key: 'meta_agent',
    label: 'Meta AI',
    group: 'ai',
    purpose: 'Meta’s AI crawler and link fetcher',
    pattern: /meta-externalagent|meta-externalfetcher/i,
    verifiedBy: [],
  },
  {
    key: 'amazonbot',
    label: 'Amazonbot',
    group: 'ai',
    purpose: 'Alexa answers and Amazon’s AI models',
    pattern: /Amazonbot/i,
    verifiedBy: ['crawl.amazonbot.amazon'],
  },
  {
    key: 'mistral_user',
    label: 'MistralAI-User',
    group: 'ai',
    purpose: 'Fetches a page when a Le Chat user asks about it',
    pattern: /MistralAI-User/i,
    verifiedBy: [],
  },
  { key: 'ccbot', label: 'CCBot', group: 'ai', purpose: 'Common Crawl, the open dataset most AI models train on', pattern: /CCBot/i, verifiedBy: [] },
  { key: 'bytespider', label: 'Bytespider', group: 'ai', purpose: 'Collects pages for ByteDance’s AI models', pattern: /Bytespider/i, verifiedBy: [] },

  { key: 'ahrefsbot', label: 'AhrefsBot', group: 'seo', purpose: 'Ahrefs’ backlink index', pattern: /AhrefsBot|AhrefsSiteAudit/i, verifiedBy: [] },
  { key: 'semrushbot', label: 'SemrushBot', group: 'seo', purpose: 'Semrush’s backlink index and audits', pattern: /SemrushBot|SiteAuditBot/i, verifiedBy: [] },
  { key: 'mj12bot', label: 'MJ12bot', group: 'seo', purpose: 'Majestic’s backlink index', pattern: /MJ12bot/i, verifiedBy: [] },
  { key: 'dotbot', label: 'DotBot', group: 'seo', purpose: 'Moz’s link index', pattern: /DotBot|rogerbot/i, verifiedBy: [] },
];

/** Anything self-identifying as automated that isn't one of the crawlers above. */
const OTHER_BOT =
  /bot\b|bot\/|crawl|spider|slurp|scrap|fetch|python-requests|python-urllib|curl\/|wget|go-http-client|okhttp|axios|node-fetch|headless|phantomjs|httpclient|libwww/i;

export type Visitor = { kind: 'crawler'; crawler: Crawler } | { kind: 'other_bot' } | { kind: 'human' };

export function identifyVisitor(userAgent: string): Visitor {
  const crawler = CRAWLERS.find((candidate) => candidate.pattern.test(userAgent));
  if (crawler) return { kind: 'crawler', crawler };
  if (!userAgent || OTHER_BOT.test(userAgent)) return { kind: 'other_bot' };
  return { kind: 'human' };
}

export function findCrawler(key: string): Crawler | undefined {
  return CRAWLERS.find((crawler) => crawler.key === key);
}

/** Whether a reverse-DNS host name belongs to one of the crawler's documented domains. */
export function hostBelongsTo(crawler: Crawler, host: string): boolean {
  const name = host.toLowerCase().replace(/\.$/, '');
  return crawler.verifiedBy.some((suffix) => name === suffix || name.endsWith(`.${suffix}`));
}

/** Googlebot Smartphone says "Mobile" in its agent; Googlebot Desktop doesn't. */
export function isSmartphoneCrawler(userAgent: string): boolean {
  return /\bMobile\b/.test(userAgent);
}
