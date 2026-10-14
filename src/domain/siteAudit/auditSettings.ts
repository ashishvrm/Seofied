import { z } from 'zod';

export const CRAWLER_USER_AGENTS = ['seofied', 'googlebot_smartphone', 'googlebot_desktop'] as const;
export type CrawlerUserAgent = (typeof CRAWLER_USER_AGENTS)[number];

export const CRAWLER_USER_AGENT_LABELS: Record<CrawlerUserAgent, string> = {
  seofied: 'Seofied bot',
  googlebot_smartphone: 'Googlebot (smartphone)',
  googlebot_desktop: 'Googlebot (desktop)',
};

export const AUDIT_SCHEDULES = ['manual', 'daily', 'weekly', 'monthly'] as const;
export type AuditSchedule = (typeof AUDIT_SCHEDULES)[number];

export const AUDIT_SCHEDULE_LABELS: Record<AuditSchedule, string> = {
  manual: 'Only when I run it',
  daily: 'Every day',
  weekly: 'Every week',
  monthly: 'Every month',
};

export const CRAWL_SPEEDS = [
  { delayMs: 1000, label: 'Gentle — 1 page a second' },
  { delayMs: 250, label: 'Normal' },
  { delayMs: 0, label: 'Fast — for sites that can take it' },
] as const;

/** Largest crawl; past INLINE_PAGE_LIMIT an audit only finishes on the worker service (no time limit). */
export const MAX_AUDIT_PAGES = 50_000;
export const INLINE_PAGE_LIMIT = 5_000;

const urlPatternSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine((pattern) => !/\s/.test(pattern), 'Patterns can’t contain spaces.');

/** How a client's site is crawled. URL patterns match anywhere in the URL; * matches any characters. */
export const siteAuditSettingsSchema = z.object({
  startUrl: z
    .string()
    .trim()
    .max(2048)
    .url('Enter a full address, like https://example.com')
    .refine((url) => /^https?:\/\//i.test(url), 'The address must start with http:// or https://'),
  maxPages: z.number().int().min(10).max(MAX_AUDIT_PAGES),
  maxDepth: z.number().int().min(1).max(50),
  crawlDelayMs: z.number().int().min(0).max(5000),
  userAgent: z.enum(CRAWLER_USER_AGENTS),
  respectRobots: z.boolean(),
  includeSubdomains: z.boolean(),
  checkExternalLinks: z.boolean(),
  /** Render pages in a real browser, as Google does, before checking them (worker service only). */
  renderJavascript: z.boolean(),
  includePatterns: z.array(urlPatternSchema).max(50),
  excludePatterns: z.array(urlPatternSchema).max(50),
  schedule: z.enum(AUDIT_SCHEDULES),
  ignoredChecks: z.array(z.string().max(60)).max(100),
});

export type SiteAuditSettings = z.infer<typeof siteAuditSettingsSchema>;

export const PAGE_LIMIT_OPTIONS = [100, 250, 500, 1000, 2500, 5000, 10_000, 25_000, 50_000] as const;

/** Sensible first settings for a client: its main domain over HTTPS, robots respected. */
export function defaultAuditSettings(primaryDomain: string | null): SiteAuditSettings {
  return {
    startUrl: primaryDomain ? `https://${primaryDomain}/` : '',
    maxPages: 500,
    maxDepth: 10,
    crawlDelayMs: 250,
    userAgent: 'seofied',
    respectRobots: true,
    includeSubdomains: false,
    checkExternalLinks: true,
    renderJavascript: false,
    includePatterns: [],
    excludePatterns: [],
    schedule: 'manual',
    ignoredChecks: [],
  };
}

/**
 * True when the URL contains the pattern, where * stands for any run of characters (case-insensitive).
 * Matched with a linear wildcard scan rather than a regular expression, so a pattern like
 * "*a*a*a*a*b" can't make the crawler backtrack for minutes on a long URL.
 */
export function matchesUrlPattern(url: string, pattern: string): boolean {
  const text = url.toLowerCase();
  const glob = `*${pattern.toLowerCase()}*`;
  let textIndex = 0;
  let globIndex = 0;
  let starIndex = -1;
  let resumeAt = 0;
  while (textIndex < text.length) {
    if (globIndex < glob.length && glob[globIndex] !== '*' && glob[globIndex] === text[textIndex]) {
      textIndex += 1;
      globIndex += 1;
    } else if (globIndex < glob.length && glob[globIndex] === '*') {
      starIndex = globIndex;
      resumeAt = textIndex;
      globIndex += 1;
    } else if (starIndex !== -1) {
      globIndex = starIndex + 1;
      resumeAt += 1;
      textIndex = resumeAt;
    } else {
      return false;
    }
  }
  while (globIndex < glob.length && glob[globIndex] === '*') globIndex += 1;
  return globIndex === glob.length;
}

/** Settings as the database stores them (a settings row, or the snapshot on an audit), read into the domain shape. */
export const storedAuditSettingsSchema = z
  .object({
    start_url: z.string(),
    max_pages: z.number().int(),
    max_depth: z.number().int(),
    crawl_delay_ms: z.number().int(),
    user_agent: z.enum(CRAWLER_USER_AGENTS),
    respect_robots: z.boolean(),
    include_subdomains: z.boolean(),
    check_external_links: z.boolean(),
    // Audits saved before JavaScript rendering existed don't carry the flag.
    render_javascript: z.boolean().default(false),
    include_patterns: z.array(z.string()),
    exclude_patterns: z.array(z.string()),
    schedule: z.enum(AUDIT_SCHEDULES),
    ignored_checks: z.array(z.string()),
  })
  .transform((stored): SiteAuditSettings => ({
    startUrl: stored.start_url,
    maxPages: stored.max_pages,
    maxDepth: stored.max_depth,
    crawlDelayMs: stored.crawl_delay_ms,
    userAgent: stored.user_agent,
    respectRobots: stored.respect_robots,
    includeSubdomains: stored.include_subdomains,
    checkExternalLinks: stored.check_external_links,
    renderJavascript: stored.render_javascript,
    includePatterns: stored.include_patterns,
    excludePatterns: stored.exclude_patterns,
    schedule: stored.schedule,
    ignoredChecks: stored.ignored_checks,
  }));
