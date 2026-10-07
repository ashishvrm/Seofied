import { listingAccuracyDataset, marketRanksDataset, rankGridDataset, reviewRatingTrendDataset } from '../../../src/domain/datasets/localDatasets';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const KEYWORDS = ['online doctor', 'urgent care near me', 'therapist near me'];
const GRID_SIZE = 7;
const SPACING_MILES = 1;
const MIDTOWN = { latitude: 40.754, longitude: -73.984 };
const NOT_IN_TOP_TWENTY = 21;

/** The prototype's deterministic pseudo-random sequence, so sample grids look the same every seed. */
function seededRandom(seed: number): () => number {
  let state = seed % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/** Ranks get worse with distance from the clinic; each keyword falls off at a different rate. */
function sampleRanks(keywordIndex: number): (number | null)[] {
  const random = seededRandom(keywordIndex * 41 + 7 + GRID_SIZE);
  const middle = (GRID_SIZE - 1) / 2;
  const ranks: (number | null)[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let column = 0; column < GRID_SIZE; column++) {
      const distance = Math.hypot(column - middle + (keywordIndex === 1 ? 1 : 0), row - middle) * SPACING_MILES;
      const rank = Math.max(1, Math.round(1 + distance * (2.2 + keywordIndex * 1.3) + (random() - 0.4) * 3));
      ranks.push(rank >= NOT_IN_TOP_TWENTY ? null : rank);
    }
  }
  return ranks;
}

/** Halcyon Health's local rankings, listings and ratings, from the prototype's Local screen. */
export function localSamples(): DatasetSample[] {
  return [
    {
      definition: rankGridDataset,
      value: {
        scans: KEYWORDS.map((keyword, index) => ({
          keyword,
          scannedAt: '2026-09-29T06:00:00Z',
          gridSize: GRID_SIZE,
          spacingMiles: SPACING_MILES,
          center: MIDTOWN,
          ranks: sampleRanks(index),
        })),
      },
    },
    {
      definition: marketRanksDataset,
      value: {
        markets: [
          { city: 'New York', averageRank: 2.1, change: 0.4 },
          { city: 'London (UK)', averageRank: 3.1, change: 0.9 },
          { city: 'Los Angeles', averageRank: 3.8, change: 1.1 },
          { city: 'Chicago', averageRank: 4.4, change: -0.6 },
          { city: 'Houston', averageRank: 6.9, change: -1.8 },
          { city: 'Phoenix', averageRank: 8.2, change: 0.2 },
        ],
        insight: 'Houston slipped 1.8 places — Mendly launched a Houston page on Sep 14.',
      },
    },
    { definition: listingAccuracyDataset, value: { accurate: 41, inconsistent: 9, missing: 4 } },
    {
      definition: reviewRatingTrendDataset,
      value: {
        months: MONTHS,
        ratings: [4.31, 4.33, 4.34, 4.36, 4.38, 4.41, 4.43, 4.46, 4.48, 4.52, 4.55, 4.58],
        insight: 'Ratings rose after you started replying to reviews in March.',
      },
    },
  ];
}
