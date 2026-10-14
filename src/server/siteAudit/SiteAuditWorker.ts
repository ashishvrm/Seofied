import 'server-only';
import { categoryScores, healthScore } from '@/domain/siteAudit/auditScoring';
import type { SiteAuditSettings } from '@/domain/siteAudit/auditSettings';
import { ServerConfig } from '@/server/config/ServerConfig';
import { logger, type Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { AuditCheckRunner, type CheckOutcome } from './AuditCheckRunner';
import type { PageSpeedMeasurement } from '@/domain/siteAudit/coreWebVitals';
import { PageSpeedClient, PageSpeedQuotaError } from './PageSpeedClient';
import type { PageRenderer } from './ChromiumPageRenderer';
import { SafeHttpClient } from './SafeHttpClient';
import { CrawlCancelledError, runPool, SiteCrawler, type CrawlResult } from './SiteCrawler';

/** Inside the web server: leaves time within the route's 800-second limit for PageSpeed and saving. */
export const INLINE_CRAWL_BUDGET_MS = 10 * 60_000;
const PAGE_BATCH = 500;
const FINDING_BATCH = 2_000;
/** Each check keeps this many example URLs; its count still covers every page. */
const MAX_URLS_PER_CHECK = 500;
const PAGES_MEASURED = 3;

export type ClaimedAudit = { auditId: string; workerToken: string; settings: SiteAuditSettings };

type PageSpeedOutcome = { results: PageSpeedMeasurement[]; status: 'complete' | 'unavailable'; note: string };

export type SiteAuditWorkerOptions = {
  crawlBudgetMs?: number;
  /** On the worker service: aborted at shutdown or when the job is taken over. The audit is left for the retry. */
  signal?: AbortSignal;
  onProgress?: (crawled: number, discovered: number, message: string) => void;
  /** Runs pages' JavaScript for audits that ask for it (the worker service has a browser; the web server doesn't). */
  renderer?: PageRenderer;
};

const NO_RENDERER_NOTE = 'JavaScript rendering runs on the worker service; this audit read the raw HTML only.';

/**
 * Runs one audit end to end in the background: crawl, Core Web Vitals, checks, score, save. It
 * writes only through the site_audit_worker_* functions with the audit's own token, so it can't
 * touch anything else, and it stops as soon as the audit is cancelled.
 */
export class SiteAuditWorker {
  private readonly log: Logger;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly audit: ClaimedAudit,
    private readonly options: SiteAuditWorkerOptions = {},
  ) {
    this.log = logger.child('siteAudit.worker');
  }

  async run(): Promise<void> {
    const { auditId, settings } = this.audit;
    const startedAt = Date.now();
    this.log.info('Audit started', { auditId, startUrl: settings.startUrl, maxPages: settings.maxPages });
    try {
      SafeHttpClient.assertFetchable(settings.startUrl);
      const crawler = new SiteCrawler(
        settings,
        new SafeHttpClient(),
        this.log,
        this.options.crawlBudgetMs ?? INLINE_CRAWL_BUDGET_MS,
        this.options.renderer ?? null,
      );
      const crawl = await crawler.crawl((crawled, discovered, message) => this.progress(crawled, discovered, message));
      if (!crawl.pages.size) throw new Error(crawl.blockedByRobots.length ? 'robots.txt blocks the start page.' : 'No pages could be crawled.');
      if (settings.renderJavascript && !this.options.renderer)
        crawl.stoppedEarlyReason = [crawl.stoppedEarlyReason, NO_RENDERER_NOTE].filter(Boolean).join(' ');
      const reached = [...crawl.pages.values()].some((page) => page.statusCode > 0);
      if (!reached)
        throw new Error(
          `The site couldn’t be reached: ${(crawl.pages.get(crawl.startUrl)?.failure || 'no response').replace(/\.$/, '')}. Check the address in Settings.`,
        );
      await this.progress(crawl.pages.size, crawl.pages.size, 'Measuring Core Web Vitals…');
      const pageSpeed = await this.measurePageSpeed(crawl);
      await this.progress(crawl.pages.size, crawl.pages.size, 'Running checks…');
      const outcomes = new AuditCheckRunner(crawl, pageSpeed.results, new Set(settings.ignoredChecks)).run();
      await this.save(crawl, outcomes, pageSpeed);
      this.log.info('Audit finished', { auditId, pages: crawl.pages.size, checksFailed: outcomes.length, durationMs: Date.now() - startedAt });
    } catch (error) {
      if (error instanceof CrawlCancelledError) {
        this.log.info('Audit stopped by the team', { auditId });
        return;
      }
      if (this.options.signal?.aborted && error === this.options.signal.reason) {
        this.log.info('Audit interrupted; the job will run it again', { auditId });
        throw error;
      }
      this.log.error('Audit failed', error, { auditId });
      await this.supabase.rpc('site_audit_worker_fail', {
        p_audit_id: auditId,
        p_token: this.audit.workerToken,
        p_reason: error instanceof Error ? error.message : 'The crawl failed.',
      });
    }
  }

  private async progress(crawled: number, discovered: number, message: string): Promise<void> {
    this.options.signal?.throwIfAborted();
    this.options.onProgress?.(crawled, discovered, message);
    const { error } = await this.supabase.rpc('site_audit_worker_progress', {
      p_audit_id: this.audit.auditId,
      p_token: this.audit.workerToken,
      p_pages_crawled: crawled,
      p_pages_discovered: discovered,
      p_message: message,
    });
    if (error) throw new CrawlCancelledError(error.message);
  }

  /** PageSpeed for the start page and the most-linked pages, on mobile and desktop. */
  private async measurePageSpeed(crawl: CrawlResult): Promise<PageSpeedOutcome> {
    const client = new PageSpeedClient(ServerConfig.googleApiKey, this.log);
    const candidates = [...crawl.pages.values()]
      .filter((page) => page.facts && page.statusCode === 200 && page.url !== crawl.startUrl)
      .sort((first, second) => (crawl.inlinks.get(second.url)?.size ?? 0) - (crawl.inlinks.get(first.url)?.size ?? 0))
      .slice(0, PAGES_MEASURED - 1)
      .map((page) => page.url);
    const urls = crawl.pages.get(crawl.startUrl)?.statusCode === 200 ? [crawl.startUrl, ...candidates] : candidates;
    const jobs = urls.flatMap((url) => (['mobile', 'desktop'] as const).map((strategy) => ({ url, strategy })));
    const results: PageSpeedMeasurement[] = [];
    let quotaReached = false;
    await runPool(jobs, 2, async ({ url, strategy }) => {
      if (quotaReached) return;
      try {
        results.push(await client.measure(url, strategy));
      } catch (error) {
        if (error instanceof PageSpeedQuotaError) quotaReached = true;
        else this.log.warn('PageSpeed measurement failed', { url, strategy, reason: error instanceof Error ? error.message : 'unknown' });
      }
    });
    if (quotaReached && !results.length) {
      const note = ServerConfig.googleApiKey
        ? 'Google’s PageSpeed quota for today is used up. Core Web Vitals will be measured on the next audit.'
        : 'Google limited anonymous PageSpeed requests. Add GOOGLE_API_KEY to measure Core Web Vitals on every audit.';
      return { results, status: 'unavailable', note };
    }
    return { results, status: results.length ? 'complete' : 'unavailable', note: results.length ? '' : 'PageSpeed Insights couldn’t measure these pages.' };
  }

  private async save(crawl: CrawlResult, outcomes: CheckOutcome[], pageSpeed: PageSpeedOutcome): Promise<void> {
    const call = async (name: string, request: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await request;
      if (error) throw new Error(`${name}: ${error.message}`);
    };
    const { auditId: p_audit_id, workerToken: p_token } = this.audit;
    const tallies = AuditCheckRunner.tallies(crawl, outcomes);
    const countsByUrl = new Map(
      tallies.map((tally) => [
        tally.url,
        { errorCount: count(tally.issues, 'error'), warningCount: count(tally.issues, 'warning'), noticeCount: count(tally.issues, 'notice') },
      ]),
    );

    const pages = [...crawl.pages.values()].map((page) => ({
      url: page.url,
      statusCode: page.statusCode,
      depth: crawl.depths.get(page.url) ?? null,
      contentType: page.contentType,
      title: page.facts?.title ?? '',
      metaDescription: page.facts?.metaDescription ?? '',
      h1: page.facts?.h1s[0] ?? '',
      wordCount: page.facts?.wordCount ?? 0,
      responseMs: page.responseMs,
      htmlBytes: page.decodedBytes,
      canonicalUrl: page.facts?.canonicalUrl ?? '',
      redirectUrl: page.redirectUrl,
      isIndexable: Boolean(page.facts && !page.facts.isNoindex && page.statusCode >= 200 && page.statusCode < 300),
      inlinks: crawl.inlinks.get(page.url)?.size ?? 0,
      outlinks: page.facts?.links.length ?? 0,
      ...countsByUrl.get(page.url),
    }));
    for (const batch of chunk(pages, PAGE_BATCH))
      await call('Saving pages', this.supabase.rpc('site_audit_worker_save_pages', { p_audit_id, p_token, p_pages: batch }));

    const checks = outcomes.map((outcome) => ({
      checkKey: outcome.key,
      severity: outcome.severity,
      category: outcome.category,
      affectedCount: outcome.findings.size,
    }));
    const findings = outcomes.flatMap((outcome) =>
      [...outcome.findings].slice(0, MAX_URLS_PER_CHECK).map(([url, detail]) => ({ checkKey: outcome.key, url, detail })),
    );
    const findingBatches = chunk(findings, FINDING_BATCH);
    await call(
      'Saving checks',
      this.supabase.rpc('site_audit_worker_save_checks', { p_audit_id, p_token, p_checks: checks, p_findings: findingBatches[0] ?? [] }),
    );
    for (const batch of findingBatches.slice(1))
      await call('Saving findings', this.supabase.rpc('site_audit_worker_save_checks', { p_audit_id, p_token, p_checks: [], p_findings: batch }));

    await call(
      'Saving PageSpeed',
      this.supabase.rpc('site_audit_worker_save_page_speed', {
        p_audit_id,
        p_token,
        p_results: pageSpeed.results,
        p_status: pageSpeed.status,
        p_note: pageSpeed.note,
      }),
    );

    const affectedBySeverity = (severity: CheckOutcome['severity']) =>
      outcomes.filter((outcome) => outcome.severity === severity).reduce((total, outcome) => total + outcome.findings.size, 0);
    await call(
      'Finishing',
      this.supabase.rpc('site_audit_worker_finish', {
        p_audit_id,
        p_token,
        p_summary: {
          healthScore: healthScore(tallies),
          pagesCrawled: crawl.pages.size,
          pagesDiscovered: crawl.pages.size + crawl.blockedByRobots.length,
          errorCount: affectedBySeverity('error'),
          warningCount: affectedBySeverity('warning'),
          noticeCount: affectedBySeverity('notice'),
          categoryScores: categoryScores(tallies),
          stoppedEarlyReason: crawl.stoppedEarlyReason,
        },
      }),
    );
  }
}

function count(issues: readonly { severity: string }[], severity: string): number {
  return issues.filter((issue) => issue.severity === severity).length;
}

function chunk<TItem>(items: readonly TItem[], size: number): TItem[][] {
  const chunks: TItem[][] = [];
  for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size));
  return chunks;
}
