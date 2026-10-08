'use client';

import { useState } from 'react';
import { TrendChart } from '@/components/charts';
import {
  Accent,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  DataTable,
  DeltaBadge,
  EmptyState,
  FilterChips,
  Page,
  ScreenHero,
  SegmentedControl,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import {
  ANALYTICS_COMPARISON_LABELS,
  ANALYTICS_COMPARISONS,
  ANALYTICS_RANGE_LABELS,
  ANALYTICS_RANGES,
  analyticsViewSetting,
  rangeMonthCount,
  summarizeMetric,
  type AnalyticsView,
} from '@/domain/analytics/analyticsRange';
import { ga4Dataset, searchConsoleDataset, type AnalyticsSource, type MetricSeries } from '@/domain/datasets/analyticsDatasets';
import { routes } from '@/domain/navigation/routes';
import { formatMetric } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { IntegrationBanner } from '../integrations/IntegrationBanner';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './AnalyticsScreen.module.scss';

const SOURCES = [
  { value: 'ga4', label: 'Google Analytics 4' },
  { value: 'searchConsole', label: 'Search Console' },
] as const;

const PROVIDER_FOR_SOURCE = { ga4: 'google_analytics_4', searchConsole: 'google_search_console' } as const;

type BreakdownRow = { label: string; values: string[]; change: number };

/** GA4 and Search Console in depth: any metric over any range, broken down by channel, page, query, device or country. */
export function AnalyticsScreen() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const savedView = useSetting(analyticsViewSetting, session.user.userId);
  // Without a ?tab= the screen opens on the source of the person's saved view.
  const [sourceKey, openSource] = useUrlTab(SOURCES, savedView.value.source);
  const ga4 = useDatasetQuery(ga4Dataset, client.id).data?.value;
  const searchConsole = useDatasetQuery(searchConsoleDataset, client.id).data?.value;
  const source = sourceKey === 'ga4' ? ga4 : searchConsole;

  return (
    <Page>
      <ScreenHero
        eyebrow="Analytics"
        context={`${SOURCES.find((option) => option.value === sourceKey)?.label} · monthly data`}
        title={
          <>
            {SOURCES.find((option) => option.value === sourceKey)?.label} <Accent>report</Accent>
          </>
        }
        description="Pick a metric and a breakdown. Save the view and it opens this way next time."
      >
        <div className={styles.heroActions}>
          <ButtonLink size="sm" href={routes.clientScreen(client.id, 'dashboard')}>
            ← Dashboard
          </ButtonLink>
          <ButtonLink size="sm" href={routes.clientScreen(client.id, 'reports')}>
            Send & schedule →
          </ButtonLink>
        </div>
      </ScreenHero>
      <SegmentedControl options={SOURCES} value={sourceKey} onChange={openSource} label="Data source" />
      <IntegrationBanner providerKey={PROVIDER_FOR_SOURCE[sourceKey]}>
        {`Connect ${SOURCES.find((option) => option.value === sourceKey)?.label} to sync this report.`}
      </IntegrationBanner>
      {savedView.isLoading ? null : source ? (
        <SourceReport
          key={sourceKey}
          source={source}
          sourceKey={sourceKey}
          initialView={savedView.value.source === sourceKey ? savedView.value : null}
          onSave={(view) => savedView.save(view)}
        />
      ) : (
        <Card>
          <EmptyState message="No data synced from this source yet." />
        </Card>
      )}
    </Page>
  );
}

type SourceReportProps = {
  source: AnalyticsSource;
  sourceKey: AnalyticsView['source'];
  initialView: AnalyticsView | null;
  onSave: (view: AnalyticsView) => void;
};

function SourceReport({ source, sourceKey, initialView, onSave }: SourceReportProps) {
  const { showToast } = useToast();
  const [metricKey, setMetricKey] = useState(() =>
    source.metrics.some((metric) => metric.key === initialView?.metricKey) ? initialView!.metricKey : source.metrics[0].key,
  );
  const [breakdownKey, setBreakdownKey] = useState(() =>
    source.breakdowns.some((breakdown) => breakdown.key === initialView?.breakdownKey) ? initialView!.breakdownKey : (source.breakdowns[0]?.key ?? ''),
  );
  const [range, setRange] = useState(initialView?.range ?? 'last_3_months');
  const [comparison, setComparison] = useState(initialView?.comparison ?? 'previous_period');
  const [filter, setFilter] = useState('');
  const metric = source.metrics.find((candidate) => candidate.key === metricKey) ?? source.metrics[0];
  const breakdown = source.breakdowns.find((candidate) => candidate.key === breakdownKey);
  const months = rangeMonthCount(range);
  // A single month has no line to draw, so the chart shows at least two.
  const shownMonths = Math.max(months, 2);
  const previous = comparison === 'previous_year' ? metric.previousYearValues.slice(-shownMonths) : metric.values.slice(-shownMonths * 2, -shownMonths);
  const rows = (breakdown?.rows ?? []).filter((row) => row.label.toLowerCase().includes(filter.trim().toLowerCase()));

  const columns: DataTableColumn<BreakdownRow>[] = breakdown
    ? [
        { key: 'label', header: breakdown.label, width: 'minmax(180px, 2fr)', render: (row) => <span className={styles.strong}>{row.label}</span> },
        ...breakdown.columns.map((column, index) => ({
          key: column,
          header: column,
          width: '110px',
          align: 'end' as const,
          render: (row: BreakdownRow) => row.values[index] ?? '—',
        })),
        ...(breakdown.rows.some((row) => row.change !== 0)
          ? [
              {
                key: 'change',
                header: 'Change',
                width: '90px',
                align: 'end' as const,
                render: (row: BreakdownRow) => <DeltaBadge value={row.change} suffix="%" />,
              },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <div className={styles.controls}>
        <FilterChips
          label="Range"
          options={ANALYTICS_RANGES.map((value) => ({ value, label: ANALYTICS_RANGE_LABELS[value] }))}
          value={range}
          onChange={setRange}
        />
        <FilterChips
          label="Compare"
          options={ANALYTICS_COMPARISONS.map((value) => ({ value, label: ANALYTICS_COMPARISON_LABELS[value] }))}
          value={comparison}
          onChange={setComparison}
        />
        <Button
          size="sm"
          onClick={() => {
            onSave({ source: sourceKey, metricKey, breakdownKey, range, comparison });
            showToast('View saved. This report opens this way next time.');
          }}
        >
          Save view
        </Button>
      </div>

      <div className={styles.metrics} role="radiogroup" aria-label="Metric">
        {source.metrics.map((candidate) => (
          <MetricTile
            key={candidate.key}
            metric={candidate}
            months={months}
            comparison={comparison}
            isSelected={candidate.key === metric.key}
            onSelect={() => setMetricKey(candidate.key)}
          />
        ))}
      </div>

      <Card>
        <CardHeader title={metric.label} description={`${source.months.at(-shownMonths)} – ${source.months.at(-1)}`} />
        <TrendChart
          series={[
            { name: metric.label, color: 'chart-2', values: metric.values.slice(-shownMonths), filled: true },
            ...(previous.length === shownMonths
              ? [{ name: comparison === 'previous_year' ? 'Last year' : 'Previous period', color: 'muted' as const, values: previous, weight: 'thin' as const }]
              : []),
          ]}
          labels={source.months.slice(-shownMonths)}
          inverted={metric.lowerIsBetter}
          format={metric.format === 'percent' ? { suffix: '%' } : metric.format === 'currency' ? { prefix: '$' } : undefined}
          height={240}
        />
      </Card>

      {breakdown ? (
        <Card padding="list" stacked={false}>
          <div className={styles.tableHeader}>
            <CardHeader title={`Breakdown by ${breakdown.label.toLowerCase()}`} description={source.breakdownPeriod} />
            <div className={styles.tableControls}>
              <FilterChips
                label="Breakdown"
                options={source.breakdowns.map((candidate) => ({ value: candidate.key, label: candidate.label }))}
                value={breakdown.key}
                onChange={setBreakdownKey}
              />
              <div className={styles.filter}>
                <TextInput
                  appearance="pill"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  placeholder="Filter rows"
                  aria-label="Filter rows"
                />
              </div>
            </div>
          </div>
          <DataTable
            label={`Breakdown by ${breakdown.label}`}
            columns={columns}
            rows={rows}
            rowKey={(row) => row.label}
            minWidth={640}
            emptyMessage="No rows match the filter."
          />
        </Card>
      ) : null}
    </>
  );
}

type MetricTileProps = { metric: MetricSeries; months: number; comparison: AnalyticsView['comparison']; isSelected: boolean; onSelect: () => void };

function MetricTile({ metric, months, comparison, isSelected, onSelect }: MetricTileProps) {
  const { value, change } = summarizeMetric(metric, months, comparison);
  const isRate = metric.format === 'percent' || metric.format === 'decimal';
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      className={isSelected ? `${styles.metric} ${styles.selected}` : styles.metric}
      onClick={onSelect}
    >
      <span className={styles.metricLabel}>{metric.label}</span>
      <span className={styles.metricValue}>{formatMetric(value, metric.format === 'decimal' ? 'decimal' : metric.format)}</span>
      {change !== null ? (
        <DeltaBadge
          value={Number(change.toFixed(1))}
          suffix={isRate ? (metric.format === 'percent' ? ' pts' : '') : '%'}
          lowerIsBetter={metric.lowerIsBetter}
          className={styles.delta}
        />
      ) : null}
    </button>
  );
}
