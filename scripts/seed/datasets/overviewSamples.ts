import { competitorLandscapeDataset } from '../../../src/domain/datasets/competitorDatasets';
import {
  overviewEventsDataset,
  overviewGoalsDataset,
  overviewKpisDataset,
  overviewRecommendationsDataset,
  overviewStrengthsDataset,
  overviewSummaryDataset,
  overviewTrafficBySectionDataset,
  overviewVisibilityTrendDataset,
} from '../../../src/domain/datasets/overviewDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { roundTo, seededRandom } from './sampleSeries';

const PROTOTYPE_MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const MONTH_NUMBER: Record<string, string> = { Aug: '08', Sep: '09', Oct: '10' };

/** A weekly series that moves from `start` to `end` with gentle deterministic noise. */
function trendBetween(seed: number, start: number, end: number, points: number, noiseShare = 0.04): number[] {
  const random = seededRandom(seed);
  const noise = Math.abs(end - start) * noiseShare + Math.abs(end) * 0.004;
  return Array.from({ length: points }, (_, index) => {
    const progress = index / (points - 1);
    const jitter = index === points - 1 ? 0 : (random() - 0.5) * 2 * noise;
    return roundTo(start + (end - start) * progress + jitter, 2);
  });
}

/** "Sep 21" in the prototype's 2026 timeline → "2026-09-21". */
function isoDate(label: string): string {
  const [month, day] = label.split(' ');
  return `2026-${MONTH_NUMBER[month]}-${day.padStart(2, '0')}`;
}

/** Halcyon Health's Home screen and competitor landscape, from the prototype. */
export function overviewSamples(): DatasetSample[] {
  const { VIS, EVENTS, SECTIONS, GOALS, COMP2, YOU2 } = DEMO_CLIENT_DATA;
  const competitorStrengths = [
    [74, 80, 78, 81, 70, 66],
    [70, 72, 64, 55, 77, 58],
    [61, 69, 59, 42, 62, 52],
    [40, 58, 33, 30, 55, 35],
  ];
  const competitorRows = COMP2 as unknown as [string, number, number, number, number, number, number, number, string][];
  const clientFootprint = YOU2 as unknown as [number, number, number, number, number, number];

  return [
    {
      definition: overviewSummaryDataset,
      value: {
        narrative:
          'The therapy refresh put 212 keywords on page one. One problem on the care site is quietly costing traffic, and AI assistants still send insurance questions to Carewell.',
      },
    },
    {
      definition: overviewRecommendationsDataset,
      value: {
        items: [
          {
            key: 'fix-care-canonicals',
            kind: 'fix',
            title: 'Stop Google dropping 1,240 care-site pages',
            detail: 'A tagging mistake from the Sep 21 release.',
            impact: '+18.4K visits/mo',
            effort: '5 min for a developer',
            actionLabel: 'Show me the fix',
            targetScreen: 'audit',
          },
          {
            key: 'create-insurance-page',
            kind: 'create',
            title: 'Publish an insurance coverage page',
            detail: 'AI assistants recommend Carewell for these questions because you have no page.',
            impact: '41 AI answers',
            effort: 'Brief ready',
            actionLabel: 'Open the brief',
            targetScreen: 'content',
          },
          {
            key: 'grow-page-two-keywords',
            kind: 'grow',
            title: 'Nudge 38 keywords from page two to page one',
            detail: 'They sit at positions 11–15 and need links from your strongest pages.',
            impact: '+9.2K visits/mo',
            effort: 'Links drafted',
            actionLabel: 'See the keywords',
            targetScreen: 'rankings',
          },
        ],
      },
    },
    {
      definition: overviewKpisDataset,
      value: {
        items: [
          {
            key: 'visibility',
            label: 'Visibility',
            value: 34.2,
            format: 'percent',
            change: 3.1,
            changeSuffix: ' pts',
            note: 'Share of all possible clicks you win',
            explanation: 'Weighted by search volume and click-through by position across 1,420 tracked keywords.',
            trend: trendBetween(3, 31.1, 34.2, 14),
          },
          {
            key: 'searchVisits',
            label: 'Visits from search',
            value: 412000,
            format: 'compact',
            change: 8,
            changeSuffix: '%',
            note: 'Estimated per month',
            explanation: 'From Search Console where connected, modelled elsewhere.',
            trend: trendBetween(14, 381000, 412000, 14).map(Math.round),
          },
          {
            key: 'pageOneKeywords',
            label: 'On page one',
            value: 1284,
            format: 'count',
            change: 62,
            changeSuffix: '',
            note: 'Keywords in the top 10',
            explanation: 'Tracked keywords ranking in positions 1–10 on Google.',
            trend: trendBetween(25, 1222, 1284, 14).map(Math.round),
          },
          {
            key: 'aiAnswerShare',
            label: 'In AI answers',
            value: 22,
            format: 'percent',
            change: 5,
            changeSuffix: ' pts',
            note: 'Of 250 tracked questions',
            explanation: 'How often ChatGPT, Gemini, Perplexity, AI Overviews, Copilot and Claude mention you.',
            trend: trendBetween(36, 17, 22, 14),
          },
        ],
      },
    },
    {
      definition: overviewVisibilityTrendDataset,
      value: {
        months: PROTOTYPE_MONTHS,
        clientValues: VIS.you,
        competitors: [
          { domain: 'carewell.com', values: VIS.carewell },
          { domain: 'mendly.com', values: VIS.mendly },
          { domain: 'vitapath.org', values: VIS.vitapath },
        ],
        forecastMonths: ['Oct', 'Nov', 'Dec'],
        forecastValues: [34.2, 35.3, 36.1, 36.9],
        events: [{ index: 10, label: 'Therapy refresh' }],
        insight:
          'On this pace you reach 36.9% by December — level with Carewell — if the care-site fix ships this week. Hover to compare month by month; tap a name to hide it.',
      },
    },
    {
      definition: overviewEventsDataset,
      value: {
        items: (EVENTS as unknown as [string, string, string, number][]).map(([date, title, detail, isNegative]) => ({
          date: isoDate(date),
          title,
          detail,
          impact: isNegative ? 'negative' : 'positive',
        })),
      },
    },
    {
      definition: overviewStrengthsDataset,
      value: {
        axes: ['Content', 'Technical', 'Links', 'AI answers', 'Speed', 'Local'],
        client: [82, 87, 62, 58, 64, 71],
        competitor: { name: 'carewell.com', values: competitorStrengths[0] },
        benchmark: { name: 'Industry median', values: [65, 79, 60, 45, 68, 60] },
      },
    },
    {
      definition: overviewTrafficBySectionDataset,
      value: { sections: (SECTIONS as unknown as [string, number, string][]).map(([name, thousands]) => ({ name, monthlyVisits: thousands * 1000 })) },
    },
    {
      definition: overviewGoalsDataset,
      value: {
        period: 'Q4',
        items: (GOALS as unknown as [string, number, number, string, string][]).map(([title, current, target, unit, status]) => ({
          title,
          current,
          target,
          format: unit === '%' ? 'percent' : 'count',
          status: status === 'On track' ? 'on_track' : status === 'At risk' ? 'at_risk' : 'needs_fixes',
        })),
      },
    },
    {
      definition: competitorLandscapeDataset,
      value: {
        client: {
          visibility: clientFootprint[0],
          visibilityChange: 3.1,
          pageOneKeywords: clientFootprint[1],
          aiAnswerShare: clientFootprint[2],
          linkingSites: clientFootprint[3],
          monthlyVisits: clientFootprint[4],
          indexedPages: clientFootprint[5],
        },
        competitors: competitorRows.map(
          ([domain, visibility, visibilityChange, pageOneKeywords, aiAnswerShare, linkingSites, monthlyVisits, indexedPages, latestMove], index) => ({
            domain,
            visibility,
            visibilityChange,
            pageOneKeywords,
            aiAnswerShare,
            linkingSites,
            monthlyVisits,
            indexedPages,
            latestMove,
            strengths: competitorStrengths[index],
          }),
        ),
      },
    },
  ];
}
