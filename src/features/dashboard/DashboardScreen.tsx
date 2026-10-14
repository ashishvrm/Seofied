'use client';

import { useMemo, useState } from 'react';
import { PeriodPicker } from '@/components/data/PeriodPicker/PeriodPicker';
import { Accent, Button, ButtonLink, Page, ScreenHero, Text, useToast } from '@/components/ui';
import { useBusinessListingsQuery, useReviewRequestsQuery, useReviewsQuery } from '@/data/hooks/useBusinessProfileQueries';
import { useCitationCampaignsQuery, useDirectoryListingsQuery } from '@/data/hooks/useCitationQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useOutreachProspectsQuery } from '@/data/hooks/useOutreachQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { activeCampaigns } from '@/domain/analytics/activeCampaigns';
import { ANALYTICS_RANGE_LABELS, dashboardPreferencesSetting, rangeMonthCount } from '@/domain/analytics/analyticsRange';
import { sourceKpis } from '@/domain/analytics/dashboardKpis';
import { weightedRating } from '@/domain/businessProfiles/attentionItems';
import { consistencyScore } from '@/domain/citations/citations';
import { DashboardLayout, dashboardLayoutSetting, dashboardWidgetDefinition, DEFAULT_DASHBOARD_LAYOUT } from '@/domain/dashboard/dashboardWidgets';
import { aiVisibilityDataset } from '@/domain/datasets/aiAnswerDatasets';
import { ga4Dataset, searchConsoleDataset } from '@/domain/datasets/analyticsDatasets';
import { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import type { HeadlineKpi } from '@/domain/datasets/datasetSchemas';
import { overviewEventsDataset } from '@/domain/datasets/overviewDatasets';
import { FunnelMetricValues } from '@/domain/funnels/FunnelCalculator';
import { routes } from '@/domain/navigation/routes';
import type { ReportWidgetKey } from '@/domain/reports/reportWidgets';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { buildReportData, useReportSources } from '../reports/useReportData';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { DataSourcesCard } from './components/DataSourcesCard';
import { AddWidgetDialog } from './widgets/AddWidgetDialog';
import type { DashboardData } from './widgets/DashboardWidgetContent';
import { DashboardWidgetGrid } from './widgets/DashboardWidgetGrid';
import styles from './DashboardScreen.module.scss';

/** Everything for a client in one place, as widgets the team arranges: one layout per client, shared by everyone on it. */
export function DashboardScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const { showToast } = useToast();
  const preferences = useSetting(dashboardPreferencesSetting, session.user.userId);
  const { range, comparison } = preferences.value;
  const layoutSetting = useSetting(dashboardLayoutSetting, client.id);
  const layout = useMemo(() => new DashboardLayout(layoutSetting.value.widgets), [layoutSetting.value]);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [generatedAt] = useState(() => Date.now());

  const ga4 = useDatasetQuery(ga4Dataset, client.id).data?.value;
  const searchConsole = useDatasetQuery(searchConsoleDataset, client.id).data?.value;
  const performance = useDatasetQuery(profilePerformanceDataset, client.id).data?.value;
  const aiVisibility = useDatasetQuery(aiVisibilityDataset, client.id).data?.value;
  const events = useDatasetQuery(overviewEventsDataset, client.id).data?.value.items ?? [];
  const reviews = useReviewsQuery(client.id).data ?? [];
  const listings = useBusinessListingsQuery(client.id).data ?? [];
  const directoryListings = useDirectoryListingsQuery(client.id).data ?? [];
  const citationCampaigns = useCitationCampaignsQuery(client.id).data ?? [];
  const reviewRequests = useReviewRequestsQuery(client.id).data ?? [];
  const prospects = useOutreachProspectsQuery(client.id).data ?? [];
  const reportSources = useReportSources(client.id);

  const kpis: HeadlineKpi[] = [
    ...(ga4 ? sourceKpis(ga4, ['sessions', 'conversions', 'revenue'], range, comparison, 'GA4') : []),
    ...(searchConsole ? sourceKpis(searchConsole, ['clicks', 'impressions', 'position'], range, comparison, 'Search Console') : []),
    ...(performance?.kpis.filter((kpi) => kpi.key === 'views' || kpi.key === 'calls') ?? []),
    ...localKpis(listings, directoryListings, aiVisibility?.shareOfVoice, aiVisibility?.change90d),
  ];
  const months = rangeMonthCount(range);
  const periodLabel = ANALYTICS_RANGE_LABELS[range];
  const reportWidgets = new Set(
    layout.widgets.map((widget) => dashboardWidgetDefinition(widget.type).reportWidget).filter((key): key is ReportWidgetKey => key !== undefined),
  );
  const data: DashboardData = {
    range,
    comparison,
    periodLabel,
    kpis: { items: kpis, colors: kpis.map((kpi) => SOURCE_COLORS[kpi.note] ?? 'chart-3') },
    ga4,
    searchConsole,
    performance,
    reviews,
    listings,
    directoryListings,
    campaigns: activeCampaigns({ citationCampaigns, reviewRequests, prospects }),
    events,
    report: buildReportData(reportSources, { widgets: reportWidgets, months, comparison, periodLabel, comparisonLabel: null, generatedAt }),
    funnels: reportSources.funnels ?? [],
    funnelValues: new FunnelMetricValues(reportSources.funnelSources, months, comparison, generatedAt),
  };

  const savePreferences = (changes: Partial<typeof preferences.value>) => preferences.save({ ...preferences.value, ...changes });
  const saveLayout = (next: DashboardLayout) =>
    layoutSetting.save(next.toValue(), { onError: () => showToast('We couldn’t save the dashboard layout. Try again.') });

  return (
    <Page>
      <ScreenHero
        eyebrow="Dashboard"
        context="GA4 · Search Console · Business Profile · reviews · citations · campaigns"
        title={
          <>
            Everything for {client.name}, <Accent>at a glance.</Accent>
          </>
        }
        description="Numbers come from the connected tools and update with each sync. Ranges use whole months."
        actions={
          <PeriodPicker
            range={range}
            comparison={comparison}
            onRangeChange={(next) => savePreferences({ range: next })}
            onComparisonChange={(next) => savePreferences({ comparison: next })}
          />
        }
      >
        <div className={styles.controls}>
          <span className={styles.actions}>
            {canEdit ? (
              <Button size="sm" variant={isCustomizing ? 'primary' : 'secondary'} onClick={() => setIsCustomizing(!isCustomizing)} aria-pressed={isCustomizing}>
                {isCustomizing ? 'Done' : 'Customize'}
              </Button>
            ) : null}
            {isCustomizing ? (
              <>
                <Button size="sm" variant="ghost" onClick={() => setIsAdding(true)} disabled={layout.isFull}>
                  Add widget +
                </Button>
                <Button size="sm" variant="ghost" onClick={() => saveLayout(new DashboardLayout(DEFAULT_DASHBOARD_LAYOUT.widgets))}>
                  Reset to default
                </Button>
              </>
            ) : null}
            <ButtonLink size="sm" href={routes.clientScreen(client, 'reports')}>
              Send & schedule →
            </ButtonLink>
          </span>
          {isCustomizing ? (
            <Text variant="caption">Move, resize or remove widgets. Changes save straight away and everyone on {client.name} sees them.</Text>
          ) : null}
        </div>
      </ScreenHero>

      <DataSourcesCard listingCount={listings.length} directoryCount={new Set(directoryListings.map((listing) => listing.directoryKey)).size} />

      <DashboardWidgetGrid layout={layout} data={data} isEditing={isCustomizing} onAdd={canEdit ? () => setIsAdding(true) : null} onChange={saveLayout} />
      <AddWidgetDialog
        isOpen={isAdding}
        layout={layout}
        funnels={data.funnels}
        onAdd={(type, funnelId) => saveLayout(layout.add(type, funnelId))}
        onClose={() => setIsAdding(false)}
      />
    </Page>
  );
}

/** Rating, citation consistency and AI share as headline tiles (live data has no history yet, so there is no change and the line is flat). */
function localKpis(
  listings: Parameters<typeof weightedRating>[0],
  directoryListings: Parameters<typeof consistencyScore>[0],
  aiShare: number | undefined,
  aiChange: number | undefined,
): HeadlineKpi[] {
  const tiles: HeadlineKpi[] = [];
  const rating = weightedRating(listings);
  if (rating !== null) {
    tiles.push({
      key: 'rating',
      label: 'Average rating',
      value: Number(rating.toFixed(1)),
      format: 'decimal',
      change: null,
      changeSuffix: '',
      note: 'Reviews',
      explanation: 'Weighted by each listing’s review count.',
      trend: [rating, rating],
    });
  }
  if (directoryListings.length) {
    const score = consistencyScore(directoryListings);
    tiles.push({
      key: 'citations',
      label: 'Citation consistency',
      value: score,
      format: 'count',
      change: null,
      changeSuffix: '',
      note: 'Citations',
      explanation: 'Share of directories showing the right details, weighted by authority.',
      trend: [score, score],
    });
  }
  if (aiShare !== undefined) {
    tiles.push({
      key: 'aiShare',
      label: 'AI share of voice',
      value: aiShare,
      format: 'percent',
      change: aiChange ?? null,
      changeSuffix: ' pts',
      note: 'AI answers',
      explanation: 'Share of tracked AI answers that mention the client.',
      trend: [aiShare - (aiChange ?? 0), aiShare],
    });
  }
  return tiles;
}

/** Each tile is colored by the tool its number comes from (the tile's note). */
const SOURCE_COLORS: Record<string, PaletteColor> = {
  GA4: 'chart-2',
  'Search Console': 'chart-1',
  Reviews: 'chart-4',
  Citations: 'chart-5',
  'AI answers': 'chart-6',
};
