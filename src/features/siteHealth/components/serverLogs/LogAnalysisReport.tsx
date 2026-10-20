'use client';

import { BarList, TrendChart } from '@/components/charts';
import { Badge, Card, CardHeader, CardRow, DataTable, StackedBar, StatTile, StatTileRow, Text, type DataTableColumn } from '@/components/ui';
import { findCrawler, type CrawlerGroup } from '@/domain/serverLogs/crawlers';
import type { CrawlerStats, LogAnalysis, LogSummary } from '@/domain/serverLogs/logSummary';
import type { SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatCompact, formatNumber, pluralize } from '@/lib/format/formatters';
import { categoryColor, type PaletteColor } from '@/lib/ui/paletteColor';
import { LogCoverageCard } from './LogCoverageCard';
import { RankedPathList } from './RankedPathList';
import { formatPeriod, formatUtcDay } from './logLabels';
import styles from './ServerLogs.module.scss';

const GROUP_INFO: Record<CrawlerGroup, { label: string; color: PaletteColor }> = {
  search: { label: 'Search', color: 'chart-1' },
  ai: { label: 'AI', color: 'chart-3' },
  seo: { label: 'SEO tool', color: 'chart-5' },
};
const LISTED = 12;

type LogAnalysisReportProps = { clientId: string; analysis: LogAnalysis; summary: LogSummary; audit: SiteAudit | null };

/** One analysed log: Googlebot's activity and waste, every crawler, AI crawlers, and the audit comparison. */
export function LogAnalysisReport({ clientId, analysis, summary, audit }: LogAnalysisReportProps) {
  const googlebot = summary.crawlers.find((crawler) => crawler.key === 'googlebot') ?? null;
  const aiHits = summary.crawlers.filter((crawler) => crawler.group === 'ai').reduce((sum, crawler) => sum + crawler.hits, 0);
  const googlebotErrors = googlebot ? googlebot.statuses.clientError + googlebot.statuses.serverError : 0;
  const period = analysis.periodStart && analysis.periodEnd ? formatPeriod(analysis.periodStart, analysis.periodEnd) : 'Unknown period';
  const skipped = analysis.totalLines - analysis.parsedLines;

  return (
    <>
      <Card>
        <CardHeader
          title="Crawl activity"
          headline={
            googlebot
              ? `Googlebot made ${pluralize(googlebot.hits, 'request')} to ${pluralize(googlebot.uniquePaths, 'URL')}.`
              : 'Googlebot doesn’t appear in this log.'
          }
          description={`${analysis.fileName} · ${period} (UTC) · ${formatNumber(analysis.parsedLines)} requests read${skipped ? `, ${pluralize(skipped, 'line')} skipped` : ''}${analysis.failureReason ? ` · ${analysis.failureReason}` : ''}`}
        />
        <StatTileRow>
          <StatTile label="Googlebot requests" value={formatCompact(googlebot?.hits ?? 0)} />
          <StatTile label="Verified by DNS" value={googlebot?.hits ? `${Math.round((googlebot.verifiedHits / googlebot.hits) * 100)}%` : '—'} />
          <StatTile
            label="Googlebot hit errors"
            value={googlebot?.hits ? `${Math.round((googlebotErrors / googlebot.hits) * 100)}%` : '—'}
            tone={googlebotErrors ? 'danger' : 'success'}
          />
          <StatTile label="AI crawler requests" value={formatCompact(aiHits)} />
          <StatTile label="Fake crawler requests" value={formatCompact(summary.totals.impostors)} tone={summary.totals.impostors ? 'danger' : 'default'} />
        </StatTileRow>
        {summary.googlebot.daily.length > 1 ? (
          <TrendChart
            labels={summary.googlebot.daily.map((day) => day.date.slice(5))}
            series={[
              { name: 'Googlebot requests', color: 'chart-1', values: summary.googlebot.daily.map((day) => day.hits), filled: true },
              { name: 'Errors (4xx/5xx)', color: 'danger', values: summary.googlebot.daily.map((day) => day.errors) },
              { name: 'Redirects', color: 'chart-4', values: summary.googlebot.daily.map((day) => day.redirects), style: 'dashed' },
            ]}
            height={200}
          />
        ) : null}
      </Card>

      <CardRow align="start">
        <BudgetCard summary={summary} />
        <Card grow={1} basis={300}>
          <CardHeader title="Sections Googlebot crawls" description="Requests by top-level folder; “/” is pages at the top level." />
          <BarList
            label="Googlebot requests by section"
            items={summary.googlebot.sections.slice(0, 8).map((section, index) => ({
              label: section.section,
              value: section.hits,
              displayValue: `${formatCompact(section.hits)} · ${pluralize(section.paths, 'URL')}`,
              color: categoryColor(index),
            }))}
          />
        </Card>
      </CardRow>

      <Card padding="list" stacked={false}>
        <div className={styles.listHeader}>
          <CardHeader
            title="Crawlers"
            description="Search engines are verified by reverse and forward DNS where their operators support it; requests that fail are someone else using the name."
          />
        </div>
        <DataTable
          label="Crawlers in the log"
          columns={CRAWLER_COLUMNS}
          rows={summary.crawlers}
          rowKey={(row) => row.key}
          minWidth={860}
          emptyMessage="No known crawlers in this log."
        />
        <Text variant="caption" className={styles.tableFootnote}>
          Also in the log: {pluralize(summary.totals.humans, 'request')} from browsers and {pluralize(summary.totals.otherBots, 'request')} from other automated
          clients.
        </Text>
      </Card>

      <CardRow align="start">
        <RankedPathList
          title="Most crawled by Googlebot"
          description="Pages Google keeps coming back to."
          paths={summary.googlebot.paths.slice(0, LISTED).map((path) => ({ path: path.path, detail: pluralize(path.hits, 'request'), status: path.status }))}
          emptyMessage="Googlebot made no requests."
        />
        <RankedPathList
          title="Errors Googlebot hit"
          description="URLs whose latest answer to Googlebot was 4xx or 5xx: fix, redirect or stop linking to them."
          paths={summary.googlebot.errorPaths
            .slice(0, LISTED)
            .map((path) => ({ path: path.path, detail: `${path.status} · ${pluralize(path.hits, 'hit')}`, status: path.status }))}
          emptyMessage="None — every URL Googlebot requested answered."
        />
      </CardRow>

      <CardRow align="start">
        <RankedPathList
          title="What AI crawlers read"
          description="Pages fetched by ChatGPT, Claude, Perplexity and other AI crawlers: the content they can cite or learn from."
          paths={summary.ai.paths.slice(0, LISTED).map((path) => ({ path: path.path, detail: `${formatNumber(path.hits)} · ${path.crawlers.join(', ')}` }))}
          emptyMessage="No AI crawlers in this log. Check robots.txt isn’t blocking the ones you want."
        />
        <LogCoverageCard clientId={clientId} summary={summary} audit={audit} />
      </CardRow>
    </>
  );
}

function BudgetCard({ summary }: { summary: LogSummary }) {
  const { budget, smartphoneHits, desktopHits } = summary.googlebot;
  const items = [
    { label: 'URLs with parameters', value: budget.parameterUrls },
    { label: 'Redirects', value: budget.redirects },
    { label: 'Errors (4xx/5xx)', value: budget.errors },
    { label: 'Scripts, styles and images', value: budget.assets },
  ];
  const share = (value: number) => (budget.total ? `${Math.round((value / budget.total) * 100)}%` : '0%');
  return (
    <Card grow={1} basis={300}>
      <CardHeader
        title="Where Googlebot’s crawl went"
        description="Requests that don’t index a page are budget spent elsewhere. A request can count in more than one row."
      />
      <BarList
        label="Googlebot requests that didn’t index a page"
        items={items.map((item, index) => ({
          label: item.label,
          value: item.value,
          displayValue: `${formatCompact(item.value)} · ${share(item.value)}`,
          color: categoryColor(index + 2),
        }))}
      />
      {smartphoneHits + desktopHits > 0 ? (
        <StackedBar
          label="Googlebot by device"
          segments={[
            { label: 'Smartphone', value: smartphoneHits, color: 'chart-1' },
            { label: 'Desktop', value: desktopHits, color: 'chart-4' },
          ]}
        />
      ) : null}
    </Card>
  );
}

const CRAWLER_COLUMNS: DataTableColumn<CrawlerStats>[] = [
  {
    key: 'crawler',
    header: 'Crawler',
    width: 'minmax(220px, 2.4fr)',
    render: (row) => (
      <span className={styles.crawlerCell}>
        <span className={styles.crawlerName}>{row.label}</span>
        <span className={styles.crawlerPurpose}>{findCrawler(row.key)?.purpose ?? ''}</span>
      </span>
    ),
  },
  { key: 'group', header: 'Type', width: '96px', render: (row) => <Badge color={GROUP_INFO[row.group].color}>{GROUP_INFO[row.group].label}</Badge> },
  { key: 'hits', header: 'Requests', width: '96px', align: 'end', render: (row) => formatNumber(row.hits) },
  { key: 'paths', header: 'URLs', width: '84px', align: 'end', render: (row) => formatNumber(row.uniquePaths) },
  {
    key: 'errors',
    header: 'Errors',
    width: '80px',
    align: 'end',
    render: (row) => {
      const errors = row.statuses.clientError + row.statuses.serverError;
      return <span className={errors ? styles.bad : undefined}>{row.hits ? `${Math.round((errors / row.hits) * 100)}%` : '—'}</span>;
    },
  },
  {
    key: 'verified',
    header: 'Verified',
    width: '110px',
    align: 'end',
    render: (row) =>
      row.canVerify ? row.hits ? `${Math.round((row.verifiedHits / row.hits) * 100)}%` : '—' : <span className={styles.muted}>Can’t verify</span>,
  },
  {
    key: 'fake',
    header: 'Fake',
    width: '76px',
    align: 'end',
    render: (row) => <span className={row.fakeHits ? styles.bad : styles.muted}>{row.canVerify ? formatNumber(row.fakeHits) : '—'}</span>,
  },
  { key: 'last', header: 'Last seen (UTC)', width: '120px', align: 'end', render: (row) => (row.lastSeen ? formatUtcDay(row.lastSeen) : '—') },
];
