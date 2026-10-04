import { visibilityRecentTrendDataset } from '../../../src/domain/datasets/visibilityDatasets';
import { DEMO_CLIENT_ROWS } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { roundTo, seededRandom } from './sampleSeries';

const WEEKS = 13;
const WEEKLY_NOISE = 0.8;

/**
 * Every sample client's weekly visibility for the last 90 days: it ends at the client's current
 * visibility and moves by its reported 90-day change, with a little deterministic noise.
 */
export function visibilitySamples(): DatasetSample[] {
  return DEMO_CLIENT_ROWS.map((row, clientIndex) => {
    const currentVisibility = row[3] as number;
    const ninetyDayChange = row[4] as number;
    const random = seededRandom(clientIndex * 37 + 11);
    const startVisibility = currentVisibility - ninetyDayChange;
    const weeklyVisibility = Array.from({ length: WEEKS }, (_, week) => {
      const progress = week / (WEEKS - 1);
      const noise = week === WEEKS - 1 ? 0 : (random() - 0.5) * WEEKLY_NOISE;
      return roundTo(startVisibility + ninetyDayChange * progress + noise, 1);
    });
    return { definition: visibilityRecentTrendDataset, clientIndex, value: { weeklyVisibility } };
  });
}
