'use client';

import type { ReactNode } from 'react';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { ButtonLink, Card, CardHeader, EmptyState } from '@/components/ui';
import type { CampaignSummary } from '@/domain/analytics/activeCampaigns';
import type { AnalyticsComparison, AnalyticsRange } from '@/domain/analytics/analyticsRange';
import type { BusinessListing } from '@/domain/businessProfiles/businessListings';
import type { Review } from '@/domain/businessProfiles/reviews';
import type { DirectoryListing } from '@/domain/citations/citations';
import { dashboardWidgetDefinition, type DashboardWidget, type DashboardWidgetDefinition } from '@/domain/dashboard/dashboardWidgets';
import type { AnalyticsSource } from '@/domain/datasets/analyticsDatasets';
import type { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { HeadlineKpi } from '@/domain/datasets/datasetSchemas';
import type { TimelineEvent } from '@/domain/datasets/overviewDatasets';
import type { Funnel } from '@/domain/funnels/funnel';
import type { FunnelMetricValues } from '@/domain/funnels/FunnelCalculator';
import { routes } from '@/domain/navigation/routes';
import type { ReportData } from '@/domain/reports/reportData';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import {
  AdsBody,
  AiAnswersBody,
  BusinessProfileBody,
  CitationsBody,
  ContentBody,
  LinksBody,
  LocalGridBody,
  RankingsBody,
  ReviewsBody,
  SiteHealthBody,
  TasksBody,
  VisibilityBody,
} from '../../reports/components/ReportWidgetBodies';
import { FunnelCard } from '../../reports/funnels/FunnelCard';
import { SearchIntentCard } from '../../reports/funnels/SearchIntentCard';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { CampaignsSection, EventsSection, LocalSection, SearchSection, TrafficSection } from '../components/DashboardSections';

/** Everything the dashboard's widgets draw from, loaded once for the whole dashboard. */
export type DashboardData = {
  range: AnalyticsRange;
  comparison: AnalyticsComparison;
  periodLabel: string;
  kpis: { items: HeadlineKpi[]; colors: PaletteColor[] };
  ga4?: AnalyticsSource;
  searchConsole?: AnalyticsSource;
  performance?: DatasetValue<typeof profilePerformanceDataset>;
  reviews: Review[];
  listings: BusinessListing[];
  directoryListings: DirectoryListing[];
  campaigns: CampaignSummary[];
  events: TimelineEvent[];
  report: ReportData;
  funnels: Funnel[];
  funnelValues: FunnelMetricValues;
};

/** One widget's content: the dashboard's own sections, a report widget in a card, or a funnel. */
export function DashboardWidgetContent({ widget, data }: { widget: DashboardWidget; data: DashboardData }) {
  const definition = dashboardWidgetDefinition(widget.type);
  const empty = <WidgetCard definition={definition} data={data} />;
  const { report } = data;

  switch (widget.type) {
    case 'kpis':
      return data.kpis.items.length ? <HeadlineKpiTiles kpis={data.kpis.items} colors={data.kpis.colors} /> : empty;
    case 'traffic':
      return data.ga4 ? <TrafficSection source={data.ga4} range={data.range} comparison={data.comparison} /> : empty;
    case 'search':
      return data.searchConsole ? <SearchSection source={data.searchConsole} range={data.range} comparison={data.comparison} /> : empty;
    case 'local':
      return data.performance || data.reviews.length || data.listings.length || data.directoryListings.length ? (
        <LocalSection performance={data.performance} reviews={data.reviews} listings={data.listings} directoryListings={data.directoryListings} />
      ) : (
        empty
      );
    case 'campaigns':
      return <CampaignsSection campaigns={data.campaigns} />;
    case 'events':
      return data.events.length ? <EventsSection events={data.events} /> : empty;
    case 'funnel':
      return <FunnelWidget widget={widget} definition={definition} data={data} />;
    case 'searchIntent': {
      const analysis = data.funnels.find((funnel) => funnel.kind === 'search_intent')?.searchIntent;
      return analysis ? <SearchIntentCard analysis={analysis} /> : empty;
    }
    case 'visibility':
      return <WidgetCard definition={definition} data={data} body={report.visibility && <VisibilityBody data={report.visibility} />} />;
    case 'rankings':
      return <WidgetCard definition={definition} data={data} body={report.rankings && <RankingsBody data={report.rankings} />} />;
    case 'siteHealth':
      return <WidgetCard definition={definition} data={data} body={report.siteHealth && <SiteHealthBody data={report.siteHealth} />} />;
    case 'aiAnswers':
      return <WidgetCard definition={definition} data={data} body={report.aiAnswers && <AiAnswersBody data={report.aiAnswers} />} />;
    case 'businessProfile':
      return <WidgetCard definition={definition} data={data} body={report.businessProfile && <BusinessProfileBody data={report.businessProfile} />} />;
    case 'reviews':
      return <WidgetCard definition={definition} data={data} body={report.reviews && <ReviewsBody data={report.reviews} />} />;
    case 'citations':
      return <WidgetCard definition={definition} data={data} body={report.citations && <CitationsBody data={report.citations} />} />;
    case 'localGrid':
      return <WidgetCard definition={definition} data={data} body={report.localGrid && <LocalGridBody data={report.localGrid} />} />;
    case 'links':
      return <WidgetCard definition={definition} data={data} body={report.links && <LinksBody data={report.links} />} />;
    case 'content':
      return <WidgetCard definition={definition} data={data} body={report.content && <ContentBody data={report.content} />} />;
    case 'ads':
      return <WidgetCard definition={definition} data={data} body={report.ads && <AdsBody data={report.ads} />} />;
    case 'tasks':
      return <WidgetCard definition={definition} data={data} body={report.tasks && <TasksBody data={report.tasks} />} />;
  }
}

/** A report widget in a card with the period and a link to its screen; the hint shows while it has no data. */
function WidgetCard({ definition, data, body }: { definition: DashboardWidgetDefinition; data: DashboardData; body?: ReactNode }) {
  const client = useActiveClient();
  return (
    <Card>
      <CardHeader
        title={definition.label}
        description={definition.reportWidget ? data.periodLabel : undefined}
        action={
          definition.screen ? (
            <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, definition.screen)}>
              Open →
            </ButtonLink>
          ) : null
        }
      />
      {body || <EmptyState message={`No data yet. ${definition.emptyHint}`} />}
    </Card>
  );
}

/** The chosen funnel, or a note when it was deleted since it was added. */
function FunnelWidget({ widget, definition, data }: { widget: DashboardWidget; definition: DashboardWidgetDefinition; data: DashboardData }) {
  const client = useActiveClient();
  const funnel = data.funnels.find((candidate) => candidate.id === widget.funnelId && candidate.kind === 'metrics');
  if (funnel) return <FunnelCard funnel={funnel} values={data.funnelValues} periodLabel={data.periodLabel} />;
  return (
    <Card>
      <CardHeader
        title={definition.label}
        action={
          <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'reports', { tab: 'funnels' })}>
            Open funnels →
          </ButtonLink>
        }
      />
      <EmptyState message="This funnel was deleted. Remove the widget, or add another funnel from the dashboard’s + card." />
    </Card>
  );
}
