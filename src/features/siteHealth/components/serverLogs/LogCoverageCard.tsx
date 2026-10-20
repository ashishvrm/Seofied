'use client';

import { Card, CardHeader, LoadingState, Text } from '@/components/ui';
import { useCrawlStatsQuery } from '@/data/hooks/useSiteAuditQueries';
import { compareLogWithAudit, type WastedCrawl } from '@/domain/serverLogs/logCoverage';
import type { LogSummary } from '@/domain/serverLogs/logSummary';
import type { SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatNumber, formatShortDate, pluralize } from '@/lib/format/formatters';
import { PathRows } from './RankedPathList';
import styles from './ServerLogs.module.scss';

const LISTED = 6;
const WASTE_LABELS: Record<WastedCrawl['reason'], string> = { noindex: 'noindex', redirect: 'redirects', broken: 'broken' };

type LogCoverageCardProps = { clientId: string; summary: LogSummary; audit: SiteAudit | null };

/** The latest site audit (what the site links to) against what Googlebot actually requested. */
export function LogCoverageCard({ clientId, summary, audit }: LogCoverageCardProps) {
  if (!audit) {
    return (
      <Card grow={1} basis={320}>
        <CardHeader title="Compared with the site audit" />
        <Text variant="caption">Run a site audit to see which pages Google skips and which it finds without links.</Text>
      </Card>
    );
  }
  return <Coverage clientId={clientId} summary={summary} audit={audit} />;
}

function Coverage({ clientId, summary, audit }: { clientId: string; summary: LogSummary; audit: SiteAudit }) {
  const statsQuery = useCrawlStatsQuery(clientId, audit.id);
  const header = <CardHeader title="Compared with the site audit" description={`Audit of ${formatShortDate(audit.startedAt)}, by path.`} />;
  if (statsQuery.isPending) {
    return (
      <Card grow={1} basis={320}>
        {header}
        <LoadingState message="Comparing with the crawl…" />
      </Card>
    );
  }
  const coverage = compareLogWithAudit(summary, statsQuery.data ?? []);
  const share = coverage.indexablePages ? Math.round((coverage.crawledIndexablePages / coverage.indexablePages) * 100) : 0;
  return (
    <Card grow={1} basis={320}>
      {header}
      <p className={styles.coverageHeadline}>
        Googlebot requested <strong>{share}%</strong> of the {pluralize(coverage.indexablePages, 'indexable page')} the audit found.
      </p>
      <section className={styles.coverageGroup} aria-label="Indexable pages Googlebot didn’t request">
        <Text variant="label">Not crawled ({formatNumber(coverage.notCrawled.count)})</Text>
        <PathRows
          label="Indexable pages Googlebot didn’t request"
          paths={coverage.notCrawled.pages.slice(0, LISTED).map((page) => ({ path: page.path, detail: pluralize(page.inlinks, 'internal link') }))}
          emptyMessage="Googlebot requested every indexable page."
        />
      </section>
      <section className={styles.coverageGroup} aria-label="Pages Googlebot requests that the site doesn’t link to">
        <Text variant="label">Crawled but not linked ({formatNumber(coverage.notLinked.count)})</Text>
        <PathRows
          label="Pages Googlebot requests that the site doesn’t link to"
          paths={coverage.notLinked.paths.slice(0, LISTED).map((path) => ({ path: path.path, detail: pluralize(path.hits, 'request') }))}
          emptyMessage="None: everything Googlebot requests is linked from the site."
        />
      </section>
      <section className={styles.coverageGroup} aria-label="Googlebot requests to pages that can’t rank">
        <Text variant="label">Spent on pages that can’t rank ({pluralize(coverage.wasted.hits, 'request')})</Text>
        <PathRows
          label="Googlebot requests to pages that can’t rank"
          paths={coverage.wasted.paths
            .slice(0, LISTED)
            .map((path) => ({ path: path.path, detail: `${WASTE_LABELS[path.reason]} · ${formatNumber(path.hits)}` }))}
          emptyMessage="None."
        />
      </section>
      {coverage.isPartial ? <Text variant="caption">This log lists more URLs than we keep, so a few “not crawled” pages may have been requested.</Text> : null}
    </Card>
  );
}
