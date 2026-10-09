'use client';

import { useState } from 'react';
import { useBusinessListingsQuery, useReviewsQuery } from '@/data/hooks/useBusinessProfileQueries';
import { useDirectoryListingsQuery } from '@/data/hooks/useCitationQueries';
import { useContentQuery } from '@/data/hooks/useContentQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useFunnelsQuery } from '@/data/hooks/useFunnelQueries';
import { useSiteAuditsQuery } from '@/data/hooks/useSiteAuditQueries';
import { useTasksQuery } from '@/data/hooks/useTaskQueries';
import { weightedRating } from '@/domain/businessProfiles/attentionItems';
import { ratingDistribution } from '@/domain/businessProfiles/reviews';
import { consistencyScore, countByStatus } from '@/domain/citations/citations';
import { stageLabel } from '@/domain/content/contentItem';
import { adOverviewDataset } from '@/domain/datasets/adDatasets';
import { aiVisibilityDataset } from '@/domain/datasets/aiAnswerDatasets';
import { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import { linkProfileDataset } from '@/domain/datasets/linkDatasets';
import { rankGridDataset } from '@/domain/datasets/localDatasets';
import { overviewKpisDataset, overviewVisibilityTrendDataset } from '@/domain/datasets/overviewDatasets';
import { rankingOverviewDataset } from '@/domain/datasets/rankingDatasets';
import { evaluateFunnel, FunnelMetricValues } from '@/domain/funnels/FunnelCalculator';
import { FUNNEL_STAGE_KEYS, FUNNEL_STAGE_LABELS } from '@/domain/funnels/funnelMetrics';
import { RankGrid } from '@/domain/local/RankGrid';
import { periodLabel, periodMonthCount, REPORT_COMPARISON_LABELS, type Report } from '@/domain/reports/report';
import type { ReportData } from '@/domain/reports/reportData';
import { reportWidgets } from '@/domain/reports/reportWidgets';
import type { SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatShortDate } from '@/lib/format/formatters';
import { useFunnelSources } from './funnels/useFunnelSources';

const MAX_LIST_ITEMS = 6;

/**
 * The report's data as of now, cut to its period: datasets for trends and headline numbers,
 * live tables for reviews, listings, content and completed work. Only selected widgets are filled.
 */
export function useReportData(clientId: string, report: Report | undefined): ReportData | null {
  const kpis = useDatasetQuery(overviewKpisDataset, clientId).data?.value;
  const visibility = useDatasetQuery(overviewVisibilityTrendDataset, clientId).data?.value;
  const rankings = useDatasetQuery(rankingOverviewDataset, clientId).data?.value;
  const aiAnswers = useDatasetQuery(aiVisibilityDataset, clientId).data?.value;
  const businessProfile = useDatasetQuery(profilePerformanceDataset, clientId).data?.value;
  const rankGrid = useDatasetQuery(rankGridDataset, clientId).data?.value;
  const links = useDatasetQuery(linkProfileDataset, clientId).data?.value;
  const audits = useSiteAuditsQuery(clientId).data;
  const funnels = useFunnelsQuery(clientId).data;
  const { sources: funnelSources } = useFunnelSources(clientId);
  const ads = useDatasetQuery(adOverviewDataset, clientId).data?.value;
  const reviews = useReviewsQuery(clientId).data;
  const listings = useBusinessListingsQuery(clientId).data;
  const directoryListings = useDirectoryListingsQuery(clientId).data;
  const content = useContentQuery(clientId).data;
  const tasks = useTasksQuery(clientId).data;
  // Captured once so the report doesn't shift while it's open.
  const [generatedAt] = useState(() => Date.now());

  if (!report) return null;
  const widgets = new Set(reportWidgets(report.sections, report.writingStyle));
  const months = periodMonthCount(report);
  const recent = <TValue>(values: readonly TValue[]) => values.slice(-months);
  const showsComparison = report.comparison !== 'none';
  const withoutChange = <TKpi extends { change: number | null }>(items: readonly TKpi[]) =>
    showsComparison ? [...items] : items.map((kpi) => ({ ...kpi, change: null }));

  const data: ReportData = {
    periodLabel: periodLabel(report),
    comparisonLabel: showsComparison ? `vs ${REPORT_COMPARISON_LABELS[report.comparison].toLowerCase()}` : null,
  };
  if (widgets.has('summary') && report.narrative) data.summary = report.narrative;
  if (widgets.has('nextSteps') && report.nextSteps.length) data.nextSteps = report.nextSteps;
  if (widgets.has('kpis') && kpis) data.kpis = withoutChange(kpis.items);
  if (widgets.has('visibility') && visibility) {
    data.visibility = {
      labels: recent(visibility.months),
      series: [
        { name: 'You', values: recent(visibility.clientValues) },
        ...visibility.competitors.slice(0, 2).map((competitor) => ({ name: competitor.domain, values: recent(competitor.values) })),
      ],
    };
  }
  if (widgets.has('rankings') && rankings) {
    data.rankings = {
      movedUp: rankings.movedUp,
      movedDown: rankings.movedDown,
      pageOneGain: rankings.pageOneGain,
      bands: rankings.bands,
      topMovers: rankings.movers.up.slice(0, 3).map(({ keyword, from, to }) => ({ keyword, from, to })),
    };
  }
  if (widgets.has('aiAnswers') && aiAnswers) {
    data.aiAnswers = {
      shareOfVoice: aiAnswers.shareOfVoice,
      change: showsComparison ? aiAnswers.change90d : 0,
      labels: recent(aiAnswers.months),
      series: aiAnswers.shareTrend.series.slice(0, 3).map((series) => ({ name: series.name, values: recent(series.values) })),
    };
  }
  if (widgets.has('businessProfile') && businessProfile) data.businessProfile = { kpis: withoutChange(businessProfile.kpis) };
  if (widgets.has('reviews') && reviews && listings) {
    data.reviews = {
      averageRating: weightedRating(listings),
      reviewCount: listings.reduce((sum, listing) => sum + listing.reviewCount, 0),
      distribution: ratingDistribution(reviews),
    };
  }
  if (widgets.has('citations') && directoryListings?.length) {
    data.citations = { score: consistencyScore(directoryListings), counts: countByStatus(directoryListings) };
  }
  if (widgets.has('localGrid') && rankGrid) {
    data.localGrid = {
      rows: rankGrid.scans.map((scan) => ({
        keyword: scan.keyword,
        topThreeShare: new RankGrid(scan.center, scan.gridSize, scan.spacingMiles, scan.ranks).topThreeShare(),
      })),
    };
  }
  if (widgets.has('links') && links) {
    data.links = {
      kpis: withoutChange(links.kpis),
      labels: recent(links.months),
      newLinks: recent(links.newLinksByMonth),
      lostLinks: recent(links.lostLinksByMonth),
    };
  }
  if (widgets.has('content') && content) {
    data.content = {
      items: content
        .filter((item) => item.stage !== 'idea')
        .slice(0, MAX_LIST_ITEMS)
        .map((item) => ({ title: item.title, stage: stageLabel(item.stage), score: item.readinessScore })),
    };
  }
  const healthHistory = completedAuditsSince(audits ?? [], generatedAt - months * 30 * 24 * 3_600_000);
  if (widgets.has('siteHealth') && healthHistory.length) {
    data.siteHealth = {
      score: healthHistory.at(-1)?.healthScore ?? 0,
      labels: healthHistory.map((audit) => formatShortDate(audit.startedAt)),
      scores: healthHistory.map((audit) => audit.healthScore ?? 0),
    };
  }
  if (widgets.has('funnels') && funnels?.length) {
    const values = new FunnelMetricValues(funnelSources, months, 'previous_period', generatedAt);
    const metricFunnels = funnels.filter((funnel) => funnel.kind === 'metrics');
    if (metricFunnels.length) {
      data.funnels = metricFunnels.map((funnel) => {
        const result = evaluateFunnel(funnel.stages, values);
        return {
          name: funnel.name,
          overallConversion: result.overallConversion,
          stages: result.stages.map((stage) => ({
            name: stage.name,
            value: stage.value,
            conversionFromPrevious: stage.conversionFromPrevious,
            change: showsComparison ? stage.change : null,
          })),
        };
      });
    }
    const intent = funnels.find((funnel) => funnel.kind === 'search_intent')?.searchIntent;
    if (intent) {
      const clicksByStage = FUNNEL_STAGE_KEYS.map((stage) => ({
        stage,
        clicks: intent.queries.filter((query) => query.stage === stage).reduce((total, query) => total + query.clicks, 0),
      }));
      const totalClicks = clicksByStage.reduce((total, entry) => total + entry.clicks, 0) || 1;
      data.searchIntent = {
        insight: intent.insight,
        stages: clicksByStage.map((entry) => ({
          label: `${FUNNEL_STAGE_LABELS[entry.stage].short} · ${FUNNEL_STAGE_LABELS[entry.stage].name}`,
          clicks: entry.clicks,
          share: Math.round((entry.clicks / totalClicks) * 100),
        })),
      };
    }
  }
  if (widgets.has('ads') && ads) data.ads = { organicClicks: ads.monthlyClicks.organic, paidClicks: ads.monthlyClicks.paid };
  if (widgets.has('tasks') && tasks) {
    const periodStart = generatedAt - months * 30 * 24 * 3_600_000;
    data.tasks = {
      completed: tasks
        .filter((task) => task.completedAt && Date.parse(task.completedAt) >= periodStart)
        .slice(0, MAX_LIST_ITEMS)
        .map((task) => task.title),
    };
  }
  return data;
}

/** Completed site audits in the report period, oldest first (site health over time). */
function completedAuditsSince(audits: readonly SiteAudit[], since: number): SiteAudit[] {
  return audits.filter((audit) => audit.status === 'completed' && audit.healthScore !== null && new Date(audit.startedAt).getTime() >= since).reverse();
}
