import type { APIRequestContext } from '@playwright/test';
import { localSupabase } from './localSupabase';

/**
 * Sample rows the feature walkthrough needs that the seed doesn't have: a funnel and two finished
 * site audits. Fixed ids keep them idempotent; they only ever touch the local stack.
 */
export const HALCYON_CLIENT_ID = '00000000-0000-4000-8000-000000000103';
const FUNNEL_ID = 'e2e00000-0000-4000-8000-00000000f001';
const CURRENT_AUDIT_ID = 'e2e00000-0000-4000-8000-00000000a002';
const PREVIOUS_AUDIT_ID = 'e2e00000-0000-4000-8000-00000000a001';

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
}
