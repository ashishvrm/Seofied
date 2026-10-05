import {
  contentMapDataset,
  opportunityKeywordsDataset,
  opportunityTopicsDataset,
  type CoverageState,
  type SearchIntent,
} from '../../../src/domain/datasets/opportunityDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { randomWalk, seededRandom } from './sampleSeries';

const CLIENT_DOMAIN = 'halcyonhealth.com';
const TREND_MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const INTENT: Record<string, SearchIntent> = { 'Ready to book': 'book', 'Ready to compare': 'compare', Researching: 'research' };
const TOPIC_BY_KEYWORD: Record<string, string> = {
  'online therapy for anxiety': 'Mental health',
  'telehealth psychiatrist near me': 'Mental health',
  'how to get adhd diagnosis as adult': 'Mental health',
  'virtual primary care': 'Primary care',
  'online prescription refill': 'Prescriptions',
  'is online therapy covered by insurance': 'Insurance & cost',
  'same day doctor appointment online': 'Primary care',
  'best telehealth app': 'Primary care',
  'uti treatment online': 'Women’s health',
  'weight loss doctor online': 'Weight management',
  'online dermatologist prescription': 'Prescriptions',
  'telehealth vs in person visit': 'Primary care',
};
/** Search phrasings per intent stage, used to name the keywords inside a content-map cell. */
const STAGE_PHRASES = [
  ['what is', 'signs of', 'how does'],
  ['best', 'reviews', 'vs in person', 'cost of'],
  ['online', 'near me', 'same day', 'book'],
];
const PREFIX_PHRASES = new Set(['best', 'cost of', 'book']);

type PrototypeKeyword = [
  keyword: string,
  intent: string,
  volume: number,
  difficulty: number,
  cpc: number,
  position: number | null,
  leaderPosition: number,
  leaderDomain: string,
  score: number,
  target: number,
];
/** [state, keyword count, thousand searches per month] */
type PrototypeCell = [CoverageState, number, number];
type PrototypeMapRow = [name: string, cells: PrototypeCell[]];

/** Halcyon Health's keyword opportunities, topics and content map, from the prototype's Opportunities screen. */
export function opportunitySamples(): DatasetSample[] {
  return [
    { definition: opportunityKeywordsDataset, value: keywordOpportunities() },
    { definition: opportunityTopicsDataset, value: { items: topics() } },
    { definition: contentMapDataset, value: { topics: contentMap() } },
  ];
}

function keywordOpportunities() {
  const keywords = DEMO_CLIENT_DATA.KW as unknown as PrototypeKeyword[];
  const reasons = DEMO_CLIENT_DATA.WHY as unknown as string[];
  const serpPool = DEMO_CLIENT_DATA.SERP_POOL as unknown as string[];
  return {
    market: 'US · English',
    competitorCount: 4,
    trendMonths: TREND_MONTHS,
    intentInsight: '“Ready to book” terms convert about 3× better. 4 of your best bets are in this group.',
    items: keywords.map(
      ([keyword, intent, monthlyVolume, difficulty, costPerClick, position, leaderPosition, leaderDomain, opportunityScore, targetPosition], index) => {
        const random = seededRandom(index * 97 + 3);
        const others = [...serpPool].filter((domain) => domain !== leaderDomain).sort(() => random() - 0.5);
        const topResults = Array.from({ length: 10 }, (_, slot) => {
          const rank = slot + 1;
          if (rank === position) return CLIENT_DOMAIN;
          if (rank === leaderPosition) return leaderDomain;
          return others.shift() ?? 'example.com';
        });
        return {
          keyword,
          intent: INTENT[intent],
          topic: TOPIC_BY_KEYWORD[keyword] ?? 'Primary care',
          monthlyVolume,
          difficulty,
          costPerClick,
          position,
          leader: { domain: leaderDomain, position: leaderPosition },
          opportunityScore,
          targetPosition,
          why: reasons[index],
          monthlyTrend: randomWalk(index * 31 + 5, 12, 60, 1, 24).map((share) => Math.round((monthlyVolume * Math.max(12, Math.min(100, share))) / 80)),
          topResults,
        };
      },
    ),
  };
}

function topics() {
  return (DEMO_CLIENT_DATA.TOPICS2 as unknown as [string, number, string, number, string][]).map(([name, keywordCount, volume, coverage, top]) => ({
    name,
    keywordCount,
    monthlyVolume: Number.parseFloat(volume) * 1000,
    coverage,
    topKeywords: top.split(' · '),
  }));
}

function contentMap() {
  const topRows = DEMO_CLIENT_DATA.CM_TOP as unknown as PrototypeMapRow[];
  const knownClusters = DEMO_CLIENT_DATA.CM_CL as unknown as Record<string, PrototypeMapRow[]>;
  const generatedClusters = DEMO_CLIENT_DATA.CM_GEN as unknown as Record<string, string[]>;
  return topRows.map(([name, cells], topicIndex) => {
    const clusterRows: PrototypeMapRow[] =
      knownClusters[name] ??
      (generatedClusters[name] ?? []).map((clusterName, clusterIndex) => {
        const random = seededRandom(topicIndex * 31 + clusterIndex * 7 + 3);
        const states: CoverageState[] = ['own', 'weak', 'gap', 'own', 'weak'];
        return [
          clusterName,
          [0, 1, 2].map(() => [states[Math.floor(random() * states.length)], 2 + Math.floor(random() * 5), 5 + Math.floor(random() * 40)] as PrototypeCell),
        ];
      });
    return {
      name,
      cells: cells.map((cell, stage) => mapCell(name, cell, stage, topicIndex, 0)),
      clusters: clusterRows.map(([clusterName, clusterCells], clusterIndex) => ({
        name: clusterName,
        cells: clusterCells.map((cell, stage) => mapCell(clusterName, cell, stage, topicIndex + 1, clusterIndex)),
      })),
    };
  });
}

/** A content-map cell with the keywords behind it (named from the row and the intent stage). */
function mapCell(rowName: string, [state, keywordCount, thousandSearches]: PrototypeCell, stage: number, seed: number, row: number) {
  const random = seededRandom(row * 17 + stage * 5 + seed * 3 + 1);
  const base = rowName.toLowerCase().replace(' & ', ' and ').replace('rx', 'prescription');
  const slug = base.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const phrases = STAGE_PHRASES[stage];
  return {
    state,
    keywordCount,
    monthlyVolume: thousandSearches * 1000,
    keywords: phrases.map((phrase, index) => {
      const keyword = stage === 0 || PREFIX_PHRASES.has(phrase) ? `${phrase} ${base}` : `${base} ${phrase}`;
      const position =
        state === 'own'
          ? 1 + Math.floor(random() * 8)
          : state === 'gap'
            ? null
            : state === 'cannibal'
              ? 6 + Math.floor(random() * 12)
              : 11 + Math.floor(random() * 20);
      const page = state === 'gap' ? null : state === 'cannibal' && index % 2 ? `/blog/${slug}-guide` : `/${slug}`;
      return { keyword, monthlyVolume: Math.round(thousandSearches * 200 * (0.5 + random())), position, page };
    }),
  };
}
