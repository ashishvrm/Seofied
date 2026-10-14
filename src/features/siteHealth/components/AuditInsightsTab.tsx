'use client';

import { BarList, DonutChart } from '@/components/charts';
import { Button, ButtonLink, Card, CardHeader, CardRow, LoadingState, Text } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useCrawlStatsQuery } from '@/data/hooks/useSiteAuditQueries';
import { searchConsoleQueryPagesDataset } from '@/domain/datasets/analyticsDatasets';
import { routes } from '@/domain/navigation/routes';
import { cannibalizationSummary, findCannibalization } from '@/domain/rankings/cannibalization';
import { AUDIT_CATEGORY_LABELS, AUDIT_SEVERITY_LABELS, findAuditCheck } from '@/domain/siteAudit/auditChecks';
import {
  auditChanges,
  crawlInsights,
  DEEP_PAGE_DEPTH,
  SLOW_RESPONSE_MS,
  THIN_CONTENT_WORDS,
  type Bucket,
  type CheckChange,
  type CrawledPageStats,
} from '@/domain/siteAudit/crawlInsights';
import type { AuditCheckResult, SiteAudit } from '@/domain/siteAudit/siteAudit';
import { downloadTextFile } from '@/lib/browser/downloadFile';
import { CsvDocument } from '@/lib/csv/CsvDocument';
import { formatNumber, formatShortDate, pluralize } from '@/lib/format/formatters';
import { categoryColor, type PaletteColor } from '@/lib/ui/paletteColor';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import styles from './AuditInsightsTab.module.scss';

type AuditInsightsTabProps = {
  clientId: string;
  audit: SiteAudit;
  previous: SiteAudit | null;
  checks: readonly AuditCheckResult[];
  previousChecks: readonly AuditCheckResult[] | null;
  onOpenCheck: (checkKey: string) => void;
};

const STATUS_COLORS: readonly PaletteColor[] = ['success', 'chart-2', 'chart-4', 'danger', 'border-strong'];
const CHANGES_LISTED = 6;

/** What an agency reports beyond the issue list: what changed, the shape of the crawl, internal linking, speed and exports. */
export function AuditInsightsTab({ clientId, audit, previous, checks, previousChecks, onOpenCheck }: AuditInsightsTabProps) {
  const client = useActiveClient();
  const statsQuery = useCrawlStatsQuery(clientId, audit.id);
  const queryPages = useDatasetQuery(searchConsoleQueryPagesDataset, clientId).data;
  if (statsQuery.isPending) return <LoadingState message="Reading the crawl…" />;
  const pages = statsQuery.data ?? [];
  const insights = crawlInsights(pages);
  const cannibalization = queryPages ? cannibalizationSummary(findCannibalization(queryPages.value.rows)) : null;
  const auditDate = formatShortDate(audit.startedAt);

  const exportIssues = () =>
    downloadTextFile(
      `${client.name} site audit issues ${audit.startedAt.slice(0, 10)}.csv`,
      CsvDocument.fromRecords(
        ['Issue', 'Severity', 'Area', 'Pages affected', 'Pages affected last audit'],
        checks.map((check) => [
          findAuditCheck(check.checkKey)?.title ?? check.checkKey,
          AUDIT_SEVERITY_LABELS[check.severity].singular,
          AUDIT_CATEGORY_LABELS[check.category],
          check.affectedCount,
          previousChecks ? (previousChecks.find((entry) => entry.checkKey === check.checkKey)?.affectedCount ?? 0) : '',
        ]),
      ).toString(),
    );
  const exportPages = () =>
    downloadTextFile(
      `${client.name} crawled pages ${audit.startedAt.slice(0, 10)}.csv`,
      CsvDocument.fromRecords(
        ['URL', 'Status code', 'Clicks from start page', 'Indexable', 'Response (ms)', 'Internal links in', 'Words', 'Errors', 'Warnings'],
        pages.map((page) => [
          page.url,
          page.statusCode,
          page.depth ?? 'orphan',
          page.isIndexable ? 'yes' : 'no',
          page.responseMs,
          page.inlinks,
          page.wordCount,
          page.errorCount,
          page.warningCount,
        ]),
      ).toString(),
    );

  return (
    <>
      <div className={styles.toolbar}>
        <Text variant="caption">
          Audit of {auditDate} · {pluralize(insights.total, 'page')} crawled
        </Text>
        <span className={styles.exports}>
          <Button size="sm" onClick={exportIssues}>
            Export issues (CSV)
          </Button>
          <Button size="sm" onClick={exportPages} disabled={!pages.length}>
            Export crawled pages (CSV)
          </Button>
        </span>
      </div>

      <CardRow align="start">
        <ChangesCard previous={previous} changes={previousChecks ? auditChanges(checks, previousChecks) : null} onOpenCheck={onOpenCheck} />
        <Card grow={1} basis={300}>
          <CardHeader title="Status codes" description="What the server answered for each crawled URL." />
          <DonutChart
            segments={insights.statusCodes
              .map((bucket, index) => ({ label: bucket.label, value: bucket.count, color: STATUS_COLORS[index] }))
              .filter((segment) => segment.value > 0)}
            centerLabel="URLs"
            size={140}
          />
          <Text variant="caption">
            {formatNumber(insights.indexable)} indexable · {formatNumber(insights.notIndexable)} kept out of Google (noindex or canonical elsewhere)
          </Text>
        </Card>
      </CardRow>

      <CardRow align="start">
        <BucketCard
          title="Click depth"
          description={`Clicks from the start page. Pages ${DEEP_PAGE_DEPTH}+ clicks deep get crawled and ranked less; orphans have no internal links at all.`}
          buckets={insights.depth}
        />
        <BucketCard title="Server response time" description={medianLabel(insights.medianResponseMs)} buckets={insights.responseTimes} />
        <BucketCard
          title="Content length"
          description={`Indexable pages under ${THIN_CONTENT_WORDS} words are often thin for search.`}
          buckets={insights.wordCounts}
        />
      </CardRow>

      <CardRow align="start">
        <PageListCard
          title="Internal linking"
          description="Orphans are in the sitemap but no page links to them; weakly linked pages have a single internal link."
          groups={[
            { label: `Orphan pages (${formatNumber(insights.orphanCount)})`, pages: insights.orphans, detail: () => 'no internal links' },
            {
              label: `Weakly linked (${formatNumber(insights.weaklyLinkedCount)})`,
              pages: insights.weaklyLinked,
              detail: (page) => pluralize(page.inlinks, 'link'),
            },
          ]}
        />
        <PageListCard
          title="Slowest pages"
          description={`${pluralize(insights.slowCount, 'page')} took over ${SLOW_RESPONSE_MS / 1000}s for the server to answer.`}
          groups={[{ label: 'Slowest responses', pages: insights.slowest, detail: (page) => `${formatNumber(page.responseMs)} ms` }]}
        />
        <Card grow={1} basis={260}>
          <CardHeader title="Content & reach" />
          <dl className={styles.facts}>
            <Fact label={`Thin pages (< ${THIN_CONTENT_WORDS} words)`} value={formatNumber(insights.thinCount)} isBad={insights.thinCount > 0} />
            <Fact label={`Deep pages (${DEEP_PAGE_DEPTH}+ clicks)`} value={formatNumber(insights.deepCount)} isBad={insights.deepCount > 0} />
            <Fact label="Orphan pages" value={formatNumber(insights.orphanCount)} isBad={insights.orphanCount > 0} />
            <Fact
              label="Pages competing in Google"
              value={cannibalization ? formatNumber(cannibalization.pages) : '—'}
              isBad={(cannibalization?.pages ?? 0) > 0}
            />
          </dl>
          {cannibalization ? (
            <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'rankings', { tab: 'cannibalization' })}>
              {cannibalization.queries ? `${pluralize(cannibalization.queries, 'query', 'queries')} cannibalized →` : 'Keyword cannibalization →'}
            </ButtonLink>
          ) : (
            <Text variant="caption">Link Search Console to check for pages competing for the same queries.</Text>
          )}
        </Card>
      </CardRow>
    </>
  );
}

function medianLabel(median: number | null): string {
  return median === null ? 'How fast the server answered.' : `Half the pages answered in under ${formatNumber(median)} ms.`;
}

function ChangesCard({
  previous,
  changes,
  onOpenCheck,
}: {
  previous: SiteAudit | null;
  changes: ReturnType<typeof auditChanges> | null;
  onOpenCheck: (checkKey: string) => void;
}) {
  if (!previous || !changes) {
    return (
      <Card grow={1.6} basis={420}>
        <CardHeader title="Since the last audit" />
        <Text variant="caption">The next audit will show which issues are new, fixed, worse or better.</Text>
      </Card>
    );
  }
  const groups: { label: string; tone: 'bad' | 'good'; entries: CheckChange[] }[] = [
    { label: 'New issues', tone: 'bad', entries: changes.appeared },
    { label: 'Got worse', tone: 'bad', entries: changes.worse },
    { label: 'Fixed', tone: 'good', entries: changes.cleared },
    { label: 'Improved', tone: 'good', entries: changes.better },
  ];
  return (
    <Card grow={1.6} basis={420}>
      <CardHeader title="Since the last audit" description={`Compared with ${formatShortDate(previous.startedAt)}.`} />
      <div className={styles.changeGroups}>
        {groups.map((group) => (
          <section key={group.label} className={styles.changeGroup} aria-label={group.label}>
            <span className={styles.changeHeading}>
              {group.label} <span className={group.tone === 'bad' ? styles.bad : styles.good}>{group.entries.length}</span>
            </span>
            {group.entries.length ? (
              <ul className={styles.changeList}>
                {group.entries.slice(0, CHANGES_LISTED).map((entry) => (
                  <li key={entry.checkKey}>
                    <button type="button" className={styles.changeItem} onClick={() => onOpenCheck(entry.checkKey)}>
                      <span className={styles.changeTitle}>{findAuditCheck(entry.checkKey)?.title ?? entry.checkKey}</span>
                      <span className={styles.changeCount}>
                        {formatNumber(entry.before)} → {formatNumber(entry.after)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Text variant="caption">None</Text>
            )}
          </section>
        ))}
      </div>
    </Card>
  );
}

function BucketCard({ title, description, buckets }: { title: string; description: string; buckets: readonly Bucket[] }) {
  return (
    <Card grow={1} basis={280}>
      <CardHeader title={title} description={description} />
      <BarList
        label={title}
        items={buckets.map((bucket, index) => ({
          label: bucket.label,
          value: bucket.count,
          displayValue: formatNumber(bucket.count),
          color: categoryColor(index),
        }))}
      />
    </Card>
  );
}

type PageGroup = { label: string; pages: readonly CrawledPageStats[]; detail: (page: CrawledPageStats) => string };

function PageListCard({ title, description, groups }: { title: string; description: string; groups: readonly PageGroup[] }) {
  return (
    <Card grow={1.2} basis={320}>
      <CardHeader title={title} description={description} />
      {groups.map((group) => (
        <section key={group.label} className={styles.pageGroup} aria-label={group.label}>
          <Text variant="label">{group.label}</Text>
          {group.pages.length ? (
            <ul className={styles.pageList}>
              {group.pages.map((page) => (
                <li key={page.url} className={styles.pageRow}>
                  <a href={page.url} target="_blank" rel="noreferrer noopener" className={styles.pageUrl}>
                    {pathLabel(page.url)}
                  </a>
                  <span className={styles.pageDetail}>{group.detail(page)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Text variant="caption">None found.</Text>
          )}
        </section>
      ))}
    </Card>
  );
}

function Fact({ label, value, isBad }: { label: string; value: string; isBad: boolean }) {
  return (
    <div className={styles.fact}>
      <dt className={styles.factLabel}>{label}</dt>
      <dd className={isBad ? styles.factBad : styles.factValue}>{value}</dd>
    </div>
  );
}

function pathLabel(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}` || '/';
  } catch {
    return url;
  }
}
