import type { APIRequestContext } from '@playwright/test';
import { localSupabase } from './localSupabase';

/**
 * Sample rows the feature walkthrough needs that the seed doesn't have: a funnel, two finished
 * site audits, mentions, Search Console positions and social posts. Fixed ids keep them
 * idempotent; they only ever touch the local stack.
 */
export const HALCYON_CLIENT_ID = '00000000-0000-4000-8000-000000000103';
const FUNNEL_ID = 'e2e00000-0000-4000-8000-00000000f001';
const CURRENT_AUDIT_ID = 'e2e00000-0000-4000-8000-00000000a002';
const PREVIOUS_AUDIT_ID = 'e2e00000-0000-4000-8000-00000000a001';
export const MENTION_QUERY_ID = 'e2e00000-0000-4000-8000-00000000b001';
export const UNLINKED_MENTION_DOMAIN = 'wellness-weekly.example';
const LINKEDIN_ACCOUNT_ID = 'e2e00000-0000-4000-8000-00000000d001';
const FACEBOOK_ACCOUNT_ID = 'e2e00000-0000-4000-8000-00000000d002';
const INSTAGRAM_ACCOUNT_ID = 'e2e00000-0000-4000-8000-00000000d003';

const AUDIT_SETTINGS = {
  start_url: 'https://halcyon.example/',
  max_pages: 500,
  max_depth: 10,
  crawl_delay_ms: 250,
  user_agent: 'seofied',
  respect_robots: true,
  include_subdomains: false,
  check_external_links: true,
  include_patterns: [],
  exclude_patterns: [],
  schedule: 'manual',
  ignored_checks: [],
};

export async function ensureWalkthroughFixtures(request: APIRequestContext): Promise<void> {
  const { url, secretKey } = localSupabase();
  const headers = { apikey: secretKey, authorization: `Bearer ${secretKey}`, 'content-type': 'application/json' };
  const upsert = async (table: string, rows: unknown, conflict: string) => {
    const response = await request.post(`${url}/rest/v1/${table}?on_conflict=${conflict}`, {
      headers: { ...headers, prefer: 'resolution=merge-duplicates' },
      data: rows,
    });
    if (!response.ok()) throw new Error(`Seeding ${table} failed: ${await response.text()}`);
  };
  const removeForAudit = async (table: string, auditId: string) => {
    await request.delete(`${url}/rest/v1/${table}?audit_id=eq.${auditId}`, { headers });
  };

  await upsert(
    'client_funnels',
    {
      id: FUNNEL_ID,
      client_id: HALCYON_CLIENT_ID,
      name: 'Search to booking',
      description: 'From being seen in Google to booking a visit.',
      kind: 'metrics',
      position: 0,
      stages: [
        { name: 'Seen in search', description: 'Impressions in Google Search', metricKeys: ['searchConsole.impressions'] },
        { name: 'Clicked through', description: 'Clicks from Google Search', metricKeys: ['searchConsole.clicks'] },
        { name: 'Visited', description: 'Sessions on the site', metricKeys: ['ga4.sessions'] },
        { name: 'Booked', description: 'Key events', metricKeys: ['ga4.conversions'] },
      ],
    },
    'id',
  );

  const audit = (id: string, daysAgo: number, healthScore: number) => ({
    id,
    client_id: HALCYON_CLIENT_ID,
    status: 'completed',
    trigger: 'manual',
    settings: AUDIT_SETTINGS,
    started_at: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    finished_at: new Date(Date.now() - daysAgo * 86_400_000 + 600_000).toISOString(),
    pages_crawled: 40,
    pages_discovered: 40,
    health_score: healthScore,
    error_count: 3,
    warning_count: 9,
    notice_count: 4,
    category_scores: {},
    page_speed_status: 'unavailable',
  });
  await upsert('site_audits', [audit(PREVIOUS_AUDIT_ID, 30, 71), audit(CURRENT_AUDIT_ID, 1, 78)], 'id');

  for (const auditId of [PREVIOUS_AUDIT_ID, CURRENT_AUDIT_ID]) {
    await removeForAudit('site_audit_checks', auditId);
    await removeForAudit('site_audit_pages', auditId);
  }
  const check = (auditId: string, key: string, severity: string, category: string, affected: number) => ({
    audit_id: auditId,
    client_id: HALCYON_CLIENT_ID,
    check_key: key,
    severity,
    category,
    affected_count: affected,
  });
  await upsert(
    'site_audit_checks',
    [
      check(PREVIOUS_AUDIT_ID, 'http_4xx', 'error', 'crawlability', 6),
      check(PREVIOUS_AUDIT_ID, 'missing_meta_description', 'warning', 'metadata', 12),
      check(PREVIOUS_AUDIT_ID, 'missing_h1', 'warning', 'content', 4),
      check(CURRENT_AUDIT_ID, 'http_4xx', 'error', 'crawlability', 2),
      check(CURRENT_AUDIT_ID, 'missing_meta_description', 'warning', 'metadata', 15),
      check(CURRENT_AUDIT_ID, 'slow_response', 'warning', 'performance', 3),
      check(CURRENT_AUDIT_ID, 'orphan_sitemap_pages', 'notice', 'links', 2),
    ],
    'audit_id,check_key',
  );
  const pages = Array.from({ length: 40 }, (_, index) => ({
    audit_id: CURRENT_AUDIT_ID,
    client_id: HALCYON_CLIENT_ID,
    url: `https://halcyon.example/${index === 0 ? '' : `page-${index}`}`,
    status_code: index % 13 === 7 ? 404 : index % 17 === 9 ? 301 : 200,
    depth: index === 0 ? 0 : index > 37 ? null : (index % 5) + 1,
    content_type: 'text/html',
    title: `Page ${index}`,
    word_count: index % 6 === 0 ? 180 : 450 + index * 40,
    response_ms: index % 9 === 4 ? 1_600 + index * 10 : 150 + index * 12,
    html_bytes: 40_000,
    is_indexable: index % 11 !== 3,
    inlinks: index > 37 ? 0 : index % 8 === 2 ? 1 : 4,
    outlinks: 12,
    error_count: index % 13 === 7 ? 1 : 0,
    warning_count: index % 6 === 0 ? 1 : 0,
  }));
  await upsert('site_audit_pages', pages, 'audit_id,url');

  await upsert(
    'mention_queries',
    {
      id: MENTION_QUERY_ID,
      client_id: HALCYON_CLIENT_ID,
      name: 'Halcyon Health',
      terms: ['Halcyon Health'],
      context_terms: [],
      excluded_terms: ['halcyon days'],
      sources: ['news', 'hacker_news', 'feeds'],
      feed_urls: ['https://www.google.com/alerts/feeds/00000000000000000000/1111111111111111111'],
      is_active: false,
      last_error: '',
    },
    'id',
  );
  await upsert('mentions', sampleMentions(), 'query_id,url_hash');
  await seedSocial(upsert);
  await upsert(
    'client_datasets',
    {
      client_id: HALCYON_CLIENT_ID,
      key: 'rankings.searchConsoleHistory',
      source: 'Google Search Console',
      data: sampleSearchConsoleHistory(),
      refreshed_at: new Date().toISOString(),
    },
    'client_id,key',
  );
}

/**
 * 90 days of Search Console positions for the seeded tracked keywords (two never shown), each
 * with its own level, trend and day-to-day wobble; deterministic so screenshots are stable.
 */
function sampleSearchConsoleHistory() {
  const keywords = [
    'virtual primary care',
    'uti treatment online',
    'online prescription refill',
    'online therapy for anxiety',
    'telehealth psychiatrist near me',
    'birth control online',
    'best telehealth app',
    'is online therapy covered by insurance',
    'halcyon health login',
    'aetna telehealth coverage',
  ];
  const end = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()) - 2 * 86_400_000;
  const dates = Array.from({ length: 90 }, (_, day) => new Date(end - (89 - day) * 86_400_000).toISOString().slice(0, 10));
  return {
    dates,
    keywords: keywords.flatMap((keyword, index) =>
      (['desktop', 'mobile'] as const).map((device) => {
        const level = keyword === 'halcyon health login' ? 1.2 : 3 + index * 2.4 + (device === 'mobile' ? 1.1 : 0);
        const trend = ((index % 3) - 1) * 3;
        const positions = dates.map((_, day) => {
          if (index % 4 === 3 && day % 3 === 0) return null;
          const value = level + trend * (1 - day / 89) + Math.sin(day / 3 + index) * 0.8;
          return Math.max(1, Math.round(value * 10) / 10);
        });
        const impressions = positions.map((position) => (position === null ? 0 : Math.round(400 / position)));
        return { keyword, device, positions, clicks: impressions.map((count) => Math.round(count * 0.06)), impressions };
      }),
    ),
  };
}

/** A month of mentions across sources, linked and not, all new (fixed ids, dates relative to today). */
function sampleMentions() {
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const samples = [
    {
      source: 'news',
      domain: UNLINKED_MENTION_DOMAIN,
      title: 'Five clinics changing mental health care in Leeds',
      has_link: false,
      days: 1,
      author: 'Priya Shah',
    },
    {
      source: 'hacker_news',
      domain: 'news.ycombinator.com',
      title: 'Show HN: How Halcyon Health built its booking flow',
      has_link: true,
      days: 2,
      author: 'halcyon_eng',
      reach: 142,
    },
    { source: 'feeds', domain: 'healthtech-digest.example', title: 'Halcyon Health opens its third clinic', has_link: true, days: 3, author: '' },
    {
      source: 'news',
      domain: 'city-paper.example',
      title: 'Therapy waiting lists: what local providers are doing',
      has_link: false,
      days: 5,
      author: 'Tom Reed',
    },
    { source: 'news', domain: 'nhs-watch.example', title: 'Private therapy demand rises again', has_link: null, days: 6, author: '' },
    { source: 'hacker_news', domain: 'news.ycombinator.com', title: 'Comment on “Ask HN: Good therapy apps?”', has_link: false, days: 8, author: 'jdoe' },
    { source: 'feeds', domain: 'counselling-review.example', title: 'Review: Halcyon Health’s online sessions', has_link: false, days: 11, author: 'A. Moss' },
    { source: 'news', domain: 'business-north.example', title: 'Halcyon Health named a top employer', has_link: true, days: 15, author: '' },
    { source: 'news', domain: 'city-paper.example', title: 'Halcyon Health partners with the university', has_link: false, days: 19, author: 'Tom Reed' },
    { source: 'feeds', domain: 'healthtech-digest.example', title: 'Funding round for mental health providers', has_link: true, days: 24, author: '' },
  ];
  return samples.map((sample, index) => {
    const url = `https://${sample.domain}/${index === 1 || index === 5 ? `item?id=${4100 + index}` : `story-${index + 1}`}`;
    return {
      id: `e2e00000-0000-4000-8000-0000000c${String(index).padStart(4, '0')}`,
      client_id: HALCYON_CLIENT_ID,
      query_id: MENTION_QUERY_ID,
      source: sample.source,
      url,
      url_hash: `e2e-${index}`,
      title: sample.title,
      snippet: `… Halcyon Health ${sample.has_link === false ? 'was mentioned by name' : 'was covered'} in this piece about access to care, with comments from patients and staff …`,
      author: sample.author,
      domain: sample.domain,
      published_at: daysAgo(sample.days),
      discovered_at: daysAgo(sample.days),
      reach: sample.reach ?? null,
      has_link: sample.has_link,
      status: 'new',
    };
  });
}

/** Deletes, by id, the outreach prospects for a domain that a test created after `since`. */
export async function removeOutreachProspectsSince(request: APIRequestContext, domain: string, since: string): Promise<void> {
  const { url, secretKey } = localSupabase();
  const headers = { apikey: secretKey, authorization: `Bearer ${secretKey}` };
  const found = await request.get(
    `${url}/rest/v1/outreach_prospects?select=id&client_id=eq.${HALCYON_CLIENT_ID}&domain=eq.${encodeURIComponent(domain)}&created_at=gte.${encodeURIComponent(since)}`,
    { headers },
  );
  for (const { id } of (await found.json()) as { id: string }[]) {
    await request.delete(`${url}/rest/v1/outreach_prospects?id=eq.${id}`, { headers });
  }
}

/**
 * Deletes, by id, the social post a test created after `since` under its exact title (light and
 * dark runs work side by side, so each removes only its own), and the alerts raised meanwhile.
 * Versions and review links cascade.
 */
export async function removeSocialPostsSince(request: APIRequestContext, since: string, title: string): Promise<void> {
  const { url, secretKey } = localSupabase();
  const headers = { apikey: secretKey, authorization: `Bearer ${secretKey}` };
  const query = new URLSearchParams({ select: 'id', client_id: `eq.${HALCYON_CLIENT_ID}`, created_at: `gte.${since}`, title: `eq.${title}` });
  const found = await request.get(`${url}/rest/v1/social_posts?${query}`, { headers });
  for (const { id } of (await found.json()) as { id: string }[]) {
    await request.delete(`${url}/rest/v1/social_posts?id=eq.${id}`, { headers });
  }
  // The client's approval raised an alert for the team; remove the ones raised during the run.
  const alerts = await request.get(
    `${url}/rest/v1/alerts?${new URLSearchParams({ select: 'id', client_id: `eq.${HALCYON_CLIENT_ID}`, target_screen: 'eq.social', created_at: `gte.${since}` })}`,
    { headers },
  );
  for (const { id } of (await alerts.json()) as { id: string }[]) {
    await request.delete(`${url}/rest/v1/alerts?id=eq.${id}`, { headers });
  }
}

type Upsert = (table: string, rows: unknown, conflict: string) => Promise<void>;

/**
 * Connected accounts (placeholder tokens, never used to publish) and posts around today: one
 * published, one partly failed, one scheduled, one the client asked to change, one draft.
 */
async function seedSocial(upsert: Upsert) {
  const account = (id: string, network: string, externalId: string, name: string) => ({
    id,
    client_id: HALCYON_CLIENT_ID,
    network,
    external_id: externalId,
    name,
    sealed_token: 'e2e-placeholder-not-a-token',
    status: 'active',
  });
  await upsert(
    'social_accounts',
    [
      account(LINKEDIN_ACCOUNT_ID, 'linkedin', 'urn:li:organization:100', 'Halcyon Health'),
      account(FACEBOOK_ACCOUNT_ID, 'facebook', '200', 'Halcyon Health'),
      account(INSTAGRAM_ACCOUNT_ID, 'instagram', '300', '@halcyonhealth'),
    ],
    'id',
  );
  const at = (days: number, hour: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return date.toISOString();
  };
  const post = (suffix: string, values: Record<string, unknown>) => ({
    id: `e2e00000-0000-4000-8000-0000000e${suffix}`,
    client_id: HALCYON_CLIENT_ID,
    review_note: '',
    reviewed_by_name: '',
    reviewed_at: null,
    published_at: null,
    scheduled_at: null,
    ...values,
  });
  await upsert(
    'social_posts',
    [
      post('0001', { title: 'Leeds clinic opening', status: 'published', scheduled_at: at(-6, 9), published_at: at(-6, 9) }),
      post('0002', { title: 'Therapy waiting times explainer', status: 'partially_published', scheduled_at: at(-2, 12), published_at: at(-2, 12) }),
      post('0003', { title: 'Free consultation week', status: 'scheduled', scheduled_at: at(3, 10) }),
      post('0004', {
        title: 'Staff spotlight: Dr Patel',
        status: 'changes_requested',
        scheduled_at: at(5, 9),
        reviewed_by_name: 'Dana (Halcyon)',
        review_note: 'Please use her full title.',
        reviewed_at: at(-1, 15),
      }),
      post('0005', { title: 'Winter wellbeing tips', status: 'draft' }),
    ],
    'id',
  );
  const body = 'Our new Leeds clinic opens on Monday — book online in two minutes.';
  const target = (postSuffix: string, accountId: string, index: number, values: Record<string, unknown> = {}) => ({
    id: `e2e00000-0000-4000-8000-0000000f${postSuffix.slice(1)}${index}`,
    post_id: `e2e00000-0000-4000-8000-0000000e${postSuffix}`,
    client_id: HALCYON_CLIENT_ID,
    account_id: accountId,
    body,
    link_url: 'https://halcyon.example/leeds',
    image_url: '',
    status: 'pending',
    external_url: '',
    error: '',
    ...values,
  });
  const waitingTimes = 'How long are therapy waiting lists — and what you can do now.';
  await upsert(
    'social_post_targets',
    [
      target('0001', LINKEDIN_ACCOUNT_ID, 1, { status: 'published', external_url: 'https://www.linkedin.com/feed/update/urn:li:share:1/' }),
      target('0001', FACEBOOK_ACCOUNT_ID, 2, { status: 'published', external_url: 'https://www.facebook.com/200_1' }),
      target('0002', LINKEDIN_ACCOUNT_ID, 1, { status: 'published', body: waitingTimes }),
      target('0002', FACEBOOK_ACCOUNT_ID, 2, { status: 'failed', body: waitingTimes, error: 'Meta: (#200) The page has restricted posting.' }),
      target('0003', LINKEDIN_ACCOUNT_ID, 1, { body: 'Free 20-minute consultations all week. Book now.' }),
      target('0004', LINKEDIN_ACCOUNT_ID, 1, { body: 'Meet Dr Patel, who leads our anxiety programme.' }),
      target('0005', FACEBOOK_ACCOUNT_ID, 1, { body: 'Five small habits for a better winter.' }),
    ],
    'id',
  );
}
