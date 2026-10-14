import { z } from 'zod';
import { AUDIT_CATEGORIES, AUDIT_SEVERITIES } from '@/domain/siteAudit/auditChecks';
import { storedAuditSettingsSchema, type SiteAuditSettings } from '@/domain/siteAudit/auditSettings';
import { PAGE_SPEED_STRATEGIES, type PageSpeedMeasurement } from '@/domain/siteAudit/coreWebVitals';
import type { CrawledPageStats } from '@/domain/siteAudit/crawlInsights';
import type { AuditCheckResult, AuditFinding, AuditPage, AuditPageQuery, SiteAudit } from '@/domain/siteAudit/siteAudit';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const AUDIT_COLUMNS =
  'id, status, trigger, started_at, finished_at, pages_crawled, pages_discovered, progress_message, health_score, error_count, warning_count, notice_count, category_scores, page_speed_status, page_speed_note, stopped_early_reason, failure_reason, settings';
const PAGE_COLUMNS =
  'url, status_code, depth, content_type, title, word_count, response_ms, html_bytes, is_indexable, inlinks, error_count, warning_count, notice_count';
const AUDIT_HISTORY_LIMIT = 24;
const FINDINGS_LIMIT = 500;
const STATS_COLUMNS = 'url, status_code, depth, is_indexable, response_ms, inlinks, word_count, error_count, warning_count';
/** PostgREST returns at most this many rows per request. */
const STATS_BATCH = 1000;
const STATS_MAX_ROWS = 10_000;

type AuditRow = Pick<
  Tables<'site_audits'>,
  | 'id'
  | 'status'
  | 'trigger'
  | 'started_at'
  | 'finished_at'
  | 'pages_crawled'
  | 'pages_discovered'
  | 'progress_message'
  | 'health_score'
  | 'error_count'
  | 'warning_count'
  | 'notice_count'
  | 'category_scores'
  | 'page_speed_status'
  | 'page_speed_note'
  | 'stopped_early_reason'
  | 'failure_reason'
  | 'settings'
>;

const auditRowSchema = z.object({
  status: z.enum(['running', 'completed', 'failed', 'cancelled']),
  trigger: z.enum(['manual', 'scheduled']),
  page_speed_status: z.enum(['pending', 'complete', 'unavailable']),
  category_scores: z.partialRecord(z.enum(AUDIT_CATEGORIES), z.number()),
});

const checkRowSchema = z.object({
  check_key: z.string(),
  severity: z.enum(AUDIT_SEVERITIES),
  category: z.enum(AUDIT_CATEGORIES),
  affected_count: z.number(),
});

const pageSpeedRowSchema = z.object({
  url: z.string(),
  strategy: z.enum(PAGE_SPEED_STRATEGIES),
  performance_score: z.number().nullable(),
  lab: z.record(z.string(), z.number()),
  field: z.object({
    overall: z.enum(['good', 'needs_improvement', 'poor']).optional(),
    metrics: z.partialRecord(
      z.enum(['lcp', 'inp', 'cls', 'fcp', 'ttfb', 'tbt']),
      z.object({ p75: z.number(), rating: z.enum(['good', 'needs_improvement', 'poor']) }),
    ),
  }),
  opportunities: z.array(z.object({ title: z.string(), savingsMs: z.number(), displayValue: z.string() })),
  error: z.string(),
});

/** Site audits for a client: their settings, every run, and each run's checks, pages and page speed. */
export class SiteAuditRepository extends SupabaseRepository {
  async settings(clientId: string): Promise<SiteAuditSettings | null> {
    const row = await this.optional('Read site audit settings', this.supabase.from('site_audit_settings').select('*').eq('client_id', clientId).maybeSingle());
    return row ? storedAuditSettingsSchema.parse(row) : null;
  }

  async saveSettings(clientId: string, settings: SiteAuditSettings, isNew: boolean): Promise<void> {
    const values = {
      start_url: settings.startUrl,
      max_pages: settings.maxPages,
      max_depth: settings.maxDepth,
      crawl_delay_ms: settings.crawlDelayMs,
      user_agent: settings.userAgent,
      respect_robots: settings.respectRobots,
      include_subdomains: settings.includeSubdomains,
      check_external_links: settings.checkExternalLinks,
      render_javascript: settings.renderJavascript,
      include_patterns: settings.includePatterns,
      exclude_patterns: settings.excludePatterns,
      schedule: settings.schedule,
      ignored_checks: settings.ignoredChecks,
    };
    const query = isNew
      ? this.supabase.from('site_audit_settings').insert({ client_id: clientId, ...values })
      : this.supabase.from('site_audit_settings').update(values).eq('client_id', clientId);
    await this.execute('Save site audit settings', query);
  }

  /** The latest audits, newest first. */
  async audits(clientId: string): Promise<SiteAudit[]> {
    const rows = await this.required(
      'List site audits',
      this.supabase.from('site_audits').select(AUDIT_COLUMNS).eq('client_id', clientId).order('started_at', { ascending: false }).limit(AUDIT_HISTORY_LIMIT),
    );
    return rows.map(SiteAuditRepository.toAudit);
  }

  async checks(auditId: string): Promise<AuditCheckResult[]> {
    const rows = await this.required(
      'List audit checks',
      this.supabase.from('site_audit_checks').select('check_key, severity, category, affected_count').eq('audit_id', auditId),
    );
    return rows.map((row) => {
      const parsed = checkRowSchema.parse(row);
      return { checkKey: parsed.check_key, severity: parsed.severity, category: parsed.category, affectedCount: parsed.affected_count };
    });
  }

  async findings(auditId: string, checkKey: string): Promise<AuditFinding[]> {
    return this.required(
      'List audit findings',
      this.supabase.from('site_audit_findings').select('url, detail').eq('audit_id', auditId).eq('check_key', checkKey).order('id').limit(FINDINGS_LIMIT),
    );
  }

  async pages(auditId: string, query: AuditPageQuery): Promise<{ pages: AuditPage[]; total: number }> {
    let request = this.supabase.from('site_audit_pages').select(PAGE_COLUMNS, { count: 'exact' }).eq('audit_id', auditId);
    if (query.search.trim()) request = request.ilike('url', `%${query.search.trim().replace(/[%_]/g, '\\$&')}%`);
    if (query.filter === 'issues') request = request.or('error_count.gt.0,warning_count.gt.0');
    if (query.filter === 'broken') request = request.or('status_code.eq.0,status_code.gte.400');
    if (query.filter === 'redirects') request = request.gte('status_code', 300).lt('status_code', 400);
    if (query.filter === 'noindex') request = request.eq('is_indexable', false).gte('status_code', 200).lt('status_code', 300);
    const from = query.page * query.pageSize;
    const { rows, total } = await this.rowsWithTotal(
      'List audit pages',
      request
        .order('error_count', { ascending: false })
        .order('warning_count', { ascending: false })
        .order('url')
        .range(from, from + query.pageSize - 1),
    );
    return {
      total,
      pages: rows.map((row) => ({
        url: row.url,
        statusCode: row.status_code,
        depth: row.depth,
        contentType: row.content_type,
        title: row.title,
        wordCount: row.word_count,
        responseMs: row.response_ms,
        htmlBytes: row.html_bytes,
        isIndexable: row.is_indexable,
        inlinks: row.inlinks,
        errorCount: row.error_count,
        warningCount: row.warning_count,
        noticeCount: row.notice_count,
      })),
    };
  }

  /** A few columns for every crawled page (in batches), for the crawl insights and the pages export. */
  async crawlStats(auditId: string): Promise<CrawledPageStats[]> {
    const stats: CrawledPageStats[] = [];
    for (let from = 0; from < STATS_MAX_ROWS; from += STATS_BATCH) {
      const rows = await this.required(
        'Read crawl stats',
        this.supabase
          .from('site_audit_pages')
          .select(STATS_COLUMNS)
          .eq('audit_id', auditId)
          .order('url')
          .range(from, from + STATS_BATCH - 1),
      );
      stats.push(
        ...rows.map((row) => ({
          url: row.url,
          statusCode: row.status_code,
          depth: row.depth,
          isIndexable: row.is_indexable,
          responseMs: row.response_ms,
          inlinks: row.inlinks,
          wordCount: row.word_count,
          errorCount: row.error_count,
          warningCount: row.warning_count,
        })),
      );
      if (rows.length < STATS_BATCH) break;
    }
    return stats;
  }

  async pageSpeed(auditId: string): Promise<PageSpeedMeasurement[]> {
    const rows = await this.required(
      'List page speed results',
      this.supabase.from('site_audit_page_speed').select('url, strategy, performance_score, lab, field, opportunities, error').eq('audit_id', auditId),
    );
    return rows.map((row) => {
      const parsed = pageSpeedRowSchema.parse(row);
      return {
        url: parsed.url,
        strategy: parsed.strategy,
        performanceScore: parsed.performance_score,
        lab: parsed.lab,
        field: parsed.field,
        opportunities: parsed.opportunities,
        error: parsed.error,
      };
    });
  }

  private static toAudit(row: AuditRow): SiteAudit {
    const parsed = auditRowSchema.parse(row);
    const settings = storedAuditSettingsSchema.safeParse(row.settings);
    return {
      id: row.id,
      status: parsed.status,
      trigger: parsed.trigger,
      startedAt: row.started_at,
      finishedAt: row.finished_at,
      pagesCrawled: row.pages_crawled,
      pagesDiscovered: row.pages_discovered,
      progressMessage: row.progress_message,
      healthScore: row.health_score,
      errorCount: row.error_count,
      warningCount: row.warning_count,
      noticeCount: row.notice_count,
      categoryScores: parsed.category_scores,
      pageSpeedStatus: parsed.page_speed_status,
      pageSpeedNote: row.page_speed_note,
      stoppedEarlyReason: row.stopped_early_reason,
      failureReason: row.failure_reason,
      settings: settings.success ? settings.data : null,
    };
  }
}
