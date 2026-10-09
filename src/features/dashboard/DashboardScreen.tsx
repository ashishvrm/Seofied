'use client';

import { useState } from 'react';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { PeriodPicker } from '@/components/data/PeriodPicker/PeriodPicker';
import { Accent, ButtonLink, Button, Checkbox, Page, ScreenHero } from '@/components/ui';
import { useBusinessListingsQuery, useReviewRequestsQuery, useReviewsQuery } from '@/data/hooks/useBusinessProfileQueries';
import { useCitationCampaignsQuery, useDirectoryListingsQuery } from '@/data/hooks/useCitationQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useIntegrationsQuery } from '@/data/hooks/useIntegrationQueries';
import { useOutreachProspectsQuery } from '@/data/hooks/useOutreachQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { activeCampaigns } from '@/domain/analytics/activeCampaigns';
import {
  DASHBOARD_SECTION_LABELS,
  DASHBOARD_SECTIONS,
  dashboardPreferencesSetting,
  type DashboardSection,
} from '@/domain/analytics/analyticsRange';
import { sourceKpis } from '@/domain/analytics/dashboardKpis';
import { weightedRating } from '@/domain/businessProfiles/attentionItems';
import { consistencyScore } from '@/domain/citations/citations';
import { aiVisibilityDataset } from '@/domain/datasets/aiAnswerDatasets';
import { ga4Dataset, searchConsoleDataset } from '@/domain/datasets/analyticsDatasets';
import { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import type { HeadlineKpi } from '@/domain/datasets/datasetSchemas';
import { overviewEventsDataset } from '@/domain/datasets/overviewDatasets';
import { routes } from '@/domain/navigation/routes';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { DataSourcesCard } from './components/DataSourcesCard';
import { CampaignsSection, EventsSection, LocalSection, SearchSection, TrafficSection } from './components/DashboardSections';
import styles from './DashboardScreen.module.scss';

/** Everything for a client in one place: analytics, local, campaigns and events, laid out the way each person likes. */
export function DashboardScreen() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const preferences = useSetting(dashboardPreferencesSetting, session.user.userId);
  const { range, comparison, hiddenSections } = preferences.value;
  const [isCustomizing, setIsCustomizing] = useState(false);
  const shows = (section: DashboardSection) => !hiddenSections.includes(section);

  const ga4 = useDatasetQuery(ga4Dataset, client.id).data?.value;
  const searchConsole = useDatasetQuery(searchConsoleDataset, client.id).data?.value;
  const performance = useDatasetQuery(profilePerformanceDataset, client.id).data?.value;
  const aiVisibility = useDatasetQuery(aiVisibilityDataset, client.id).data?.value;
  const events = useDatasetQuery(overviewEventsDataset, client.id).data?.value.items ?? [];
  const integrations = useIntegrationsQuery(session.membership.workspaceId).data ?? [];
  const reviews = useReviewsQuery(client.id).data ?? [];
  const listings = useBusinessListingsQuery(client.id).data ?? [];
  const directoryListings = useDirectoryListingsQuery(client.id).data ?? [];
  const citationCampaigns = useCitationCampaignsQuery(client.id).data ?? [];
  const reviewRequests = useReviewRequestsQuery(client.id).data ?? [];
  const prospects = useOutreachProspectsQuery(client.id).data ?? [];

  const kpis: HeadlineKpi[] = [
    ...(ga4 ? sourceKpis(ga4, ['sessions', 'conversions', 'revenue'], range, comparison, 'GA4') : []),
    ...(searchConsole ? sourceKpis(searchConsole, ['clicks', 'impressions', 'position'], range, comparison, 'Search Console') : []),
    ...(performance?.kpis.filter((kpi) => kpi.key === 'views' || kpi.key === 'calls') ?? []),
    ...localKpis(listings, directoryListings, aiVisibility?.shareOfVoice, aiVisibility?.change90d),
  ];

  const savePreferences = (changes: Partial<typeof preferences.value>) => preferences.save({ ...preferences.value, ...changes });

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
            <Button size="sm" onClick={() => setIsCustomizing(!isCustomizing)} aria-expanded={isCustomizing}>
              Customize
            </Button>
            <ButtonLink size="sm" href={routes.clientScreen(client.id, 'reports')}>
              Send & schedule →
            </ButtonLink>
          </span>
        </div>
        {isCustomizing ? (
          <div className={styles.customize}>
            {DASHBOARD_SECTIONS.map((section) => (
              <label key={section} className={styles.section}>
                <Checkbox
                  checked={shows(section)}
                  onChange={(isShown) =>
                    savePreferences({ hiddenSections: isShown ? hiddenSections.filter((hidden) => hidden !== section) : [...hiddenSections, section] })
                  }
                  label={DASHBOARD_SECTION_LABELS[section]}
                />
                {DASHBOARD_SECTION_LABELS[section]}
              </label>
            ))}
          </div>
        ) : null}
      </ScreenHero>

      <DataSourcesCard
        clientId={client.id}
        integrations={integrations}
        listingCount={listings.length}
        directoryCount={new Set(directoryListings.map((listing) => listing.directoryKey)).size}
      />

      {shows('kpis') && kpis.length ? <HeadlineKpiTiles kpis={kpis} colors={kpis.map((kpi) => SOURCE_COLORS[kpi.note] ?? 'chart-3')} /> : null}
      {shows('ga4') && ga4 ? <TrafficSection clientId={client.id} source={ga4} range={range} comparison={comparison} /> : null}
      {shows('searchConsole') && searchConsole ? <SearchSection clientId={client.id} source={searchConsole} range={range} comparison={comparison} /> : null}
      {shows('local') && (performance || reviews.length || listings.length || directoryListings.length) ? (
        <LocalSection clientId={client.id} performance={performance} reviews={reviews} listings={listings} directoryListings={directoryListings} />
      ) : null}
      {shows('campaigns') ? <CampaignsSection clientId={client.id} campaigns={activeCampaigns({ citationCampaigns, reviewRequests, prospects })} /> : null}
      {shows('events') && events.length ? <EventsSection events={events} /> : null}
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
