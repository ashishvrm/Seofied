'use client';

import { useState } from 'react';
import { DonutChart, TrendChart } from '@/components/charts';
import { ButtonLink, Card, CardHeader, CardRow, DataTable, FilterChips, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { CampaignSummary } from '@/domain/analytics/activeCampaigns';
import { rangeMonthCount, type AnalyticsComparison, type AnalyticsRange } from '@/domain/analytics/analyticsRange';
import type { BusinessListing } from '@/domain/businessProfiles/businessListings';
import { weightedRating } from '@/domain/businessProfiles/attentionItems';
import { ratingDistribution, type Review } from '@/domain/businessProfiles/reviews';
import { CITATION_STATUS_INFO, CITATION_STATUSES, countByStatus, type DirectoryListing } from '@/domain/citations/citations';
import type { AnalyticsSource } from '@/domain/datasets/analyticsDatasets';
import type { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { TimelineEvent } from '@/domain/datasets/overviewDatasets';
import { routes } from '@/domain/navigation/routes';
import { formatCompact, formatShortDate, parseCompactNumber } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import styles from './DashboardSections.module.scss';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

const THOUSAND = 1000;

/** A metric's months in the range, with the comparison line beside it. */
function comparisonSeries(source: AnalyticsSource, metricKey: string, range: AnalyticsRange, comparison: AnalyticsComparison) {
  const metric = source.metrics.find((candidate) => candidate.key === metricKey);
  if (!metric) return null;
  const months = Math.max(rangeMonthCount(range), 6);
  const previous = comparison === 'previous_year' ? metric.previousYearValues.slice(-months) : metric.values.slice(-months * 2, -months);
  return {
    labels: source.months.slice(-months),
    current: metric.values.slice(-months).map((value) => value / THOUSAND),
    previous: previous.length === months ? previous.map((value) => value / THOUSAND) : null,
  };
}

type SourceCardProps = { source: AnalyticsSource; range: AnalyticsRange; comparison: AnalyticsComparison };

export function TrafficSection({ source, range, comparison }: SourceCardProps) {
  const client = useActiveClient();
  const sessions = comparisonSeries(source, 'sessions', range, comparison);
  const channels = source.breakdowns.find((breakdown) => breakdown.key === 'channel');
  return (
    <CardRow>
      <Card grow={1.6} basis={420}>
        <CardHeader
          title="Website traffic · Google Analytics 4"
          action={
            <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'analytics', { tab: 'ga4' })}>
              Open GA4 report →
            </ButtonLink>
          }
        />
        {sessions ? (
          <TrendChart
            series={[
              { name: 'Sessions (K)', color: 'chart-2', values: sessions.current, filled: true },
              ...(sessions.previous
                ? [
                    {
                      name: comparison === 'previous_year' ? 'Last year' : 'Previous period',
                      color: 'muted' as const,
                      values: sessions.previous,
                      weight: 'thin' as const,
                    },
                  ]
                : []),
            ]}
            labels={sessions.labels}
            format={{ suffix: 'K' }}
            height={190}
          />
        ) : null}
      </Card>
      {channels ? (
        <Card grow={1} basis={280}>
          <CardHeader title="Sessions by channel" description={source.breakdownPeriod} />
          <DonutChart
            segments={channels.rows.map((row, index) => ({ label: row.label, value: parseCompactNumber(row.values[0]) ?? 0, color: categoryColor(index) }))}
            totalLabel={formatCompact(channels.rows.reduce((sum, row) => sum + (parseCompactNumber(row.values[0]) ?? 0), 0))}
            centerLabel="sessions"
            size={150}
          />
        </Card>
      ) : null}
    </CardRow>
  );
}

type QueryRow = { label: string; values: string[] };

export function SearchSection({ source, range, comparison }: SourceCardProps) {
  const client = useActiveClient();
  const clicks = comparisonSeries(source, 'clicks', range, comparison);
  const queries = source.breakdowns.find((breakdown) => breakdown.key === 'query');
  const columns: DataTableColumn<QueryRow>[] = [
    { key: 'query', header: 'Query', width: 'minmax(180px, 2fr)', render: (row) => <span className={styles.strong}>{row.label}</span> },
    ...(queries?.columns ?? []).map((column, index) => ({
      key: column,
      header: column,
      width: '80px',
      align: 'end' as const,
      render: (row: QueryRow) => row.values[index],
    })),
  ];
  return (
    <CardRow>
      <Card grow={1.2} basis={380}>
        <CardHeader
          title="Search clicks · Search Console"
          action={
            <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'analytics', { tab: 'searchConsole' })}>
              Open Search Console report →
            </ButtonLink>
          }
        />
        {clicks ? (
          <TrendChart
            series={[
              { name: 'Clicks (K)', color: 'chart-1', values: clicks.current, filled: true },
              ...(clicks.previous
                ? [
                    {
                      name: comparison === 'previous_year' ? 'Last year' : 'Previous period',
                      color: 'muted' as const,
                      values: clicks.previous,
                      weight: 'thin' as const,
                    },
                  ]
                : []),
            ]}
            labels={clicks.labels}
            format={{ suffix: 'K' }}
            height={180}
          />
        ) : null}
      </Card>
      {queries ? (
        <Card grow={1.4} basis={420} padding="list" stacked={false}>
          <div className={styles.tableHeader}>
            <CardHeader title="Top queries" description={source.breakdownPeriod} />
          </div>
          <DataTable label="Top queries" columns={columns} rows={queries.rows} rowKey={(row) => row.label} minWidth={560} />
        </Card>
      ) : null}
    </CardRow>
  );
}

type LocalSectionProps = {
  performance: DatasetValue<typeof profilePerformanceDataset> | undefined;
  reviews: readonly Review[];
  listings: readonly BusinessListing[];
  directoryListings: readonly DirectoryListing[];
};

export function LocalSection({ performance, reviews, listings, directoryListings }: LocalSectionProps) {
  const client = useActiveClient();
  const rating = weightedRating(listings);
  const counts = countByStatus(directoryListings);
  return (
    <CardRow align="start">
      {performance ? (
        <Card grow={1.4} basis={380}>
          <CardHeader
            title="Business Profile · all listings"
            action={
              <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'gbp')}>
                Open →
              </ButtonLink>
            }
          />
          <TrendChart
            series={[
              { name: 'Views from Search (K)', color: 'chart-1', values: performance.viewsFromSearch.map((views) => views / THOUSAND), filled: true },
              { name: 'Views from Maps (K)', color: 'chart-3', values: performance.viewsFromMaps.map((views) => views / THOUSAND) },
            ]}
            labels={performance.months}
            format={{ suffix: 'K' }}
            height={170}
          />
        </Card>
      ) : null}
      {reviews.length || rating !== null ? (
        <Card grow={1} basis={260}>
          <CardHeader
            title="Reviews"
            action={
              <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'gbp', { tab: 'reviews' })}>
                Open →
              </ButtonLink>
            }
          />
          <p className={styles.bigNumber}>{rating === null ? '—' : `${rating.toFixed(1)} ★`}</p>
          <ul className={styles.distribution}>
            {ratingDistribution(reviews).map(({ stars, share }) => (
              <li key={stars} className={styles.distributionRow}>
                <span>{stars} ★</span>
                <ProgressBar value={share} color={stars > 3 ? 'chart-4' : 'chart-5'} thickness="thin" label={`${stars} star share`} />
                <span>{share}%</span>
              </li>
            ))}
          </ul>
          <Text variant="caption">From the {reviews.length} most recent reviews</Text>
        </Card>
      ) : null}
      {directoryListings.length ? (
        <Card grow={1} basis={260}>
          <CardHeader
            title="Citations"
            action={
              <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'citations')}>
                Open →
              </ButtonLink>
            }
          />
          <DonutChart
            segments={CITATION_STATUSES.map((status) => ({
              label: CITATION_STATUS_INFO[status].label,
              value: counts[status],
              color: CITATION_STATUS_INFO[status].color,
            }))}
            centerLabel="listings"
            size={130}
          />
        </Card>
      ) : null}
    </CardRow>
  );
}

export function CampaignsSection({ campaigns }: { campaigns: readonly CampaignSummary[] }) {
  const client = useActiveClient();
  const columns: DataTableColumn<CampaignSummary>[] = [
    { key: 'name', header: 'Campaign', width: 'minmax(200px, 1.6fr)', render: (campaign) => <span className={styles.strong}>{campaign.name}</span> },
    { key: 'kind', header: 'Type', width: '130px', render: (campaign) => campaign.kind },
    {
      key: 'progress',
      header: 'Progress',
      width: '150px',
      render: (campaign) =>
        campaign.progress === null ? (
          '—'
        ) : (
          <span className={styles.progress}>
            <ProgressBar value={campaign.progress} color="success" thickness="thin" label={`${campaign.name} progress`} className={styles.progressBar} />
            <span>{campaign.progress}%</span>
          </span>
        ),
    },
    { key: 'status', header: 'Status', width: '100px', render: (campaign) => campaign.status },
    { key: 'detail', header: 'Where it stands', width: 'minmax(200px, 1.6fr)', render: (campaign) => campaign.detail },
  ];
  return (
    <Card padding="list" stacked={false}>
      <div className={styles.tableHeader}>
        <CardHeader title="Active campaigns across Seofied" />
      </div>
      <DataTable
        label="Active campaigns"
        columns={columns}
        rows={campaigns}
        rowKey={(campaign) => `${campaign.kind}-${campaign.name}`}
        rowHref={(campaign) => routes.clientScreen(client, campaign.screen, campaign.query)}
        minWidth={820}
        emptyMessage="No campaigns running."
      />
    </Card>
  );
}

const IMPACT_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'positive', label: 'Good news' },
  { value: 'negative', label: 'Needs attention' },
  { value: 'neutral', label: 'Context' },
] as const;
type ImpactFilter = (typeof IMPACT_FILTERS)[number]['value'];
const IMPACT_COLORS = { positive: 'success', negative: 'danger', neutral: 'muted' } as const;

export function EventsSection({ events }: { events: readonly TimelineEvent[] }) {
  const [filter, setFilter] = useState<ImpactFilter>('all');
  const shown = events.filter((event) => filter === 'all' || event.impact === filter);
  return (
    <Card>
      <CardHeader title="Events" description="Releases, Google updates and campaign milestones that moved the numbers." />
      <FilterChips label="Event filter" options={IMPACT_FILTERS} value={filter} onChange={setFilter} />
      <ul className={styles.events}>
        {shown.map((event) => (
          <li key={`${event.date}-${event.title}`} className={styles.event} data-impact={IMPACT_COLORS[event.impact]}>
            <span className={styles.eventDate}>{formatShortDate(event.date)}</span>
            <span className={styles.eventText}>
              <span className={styles.strong}>{event.title}</span>
              <Text variant="caption">{event.detail}</Text>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
