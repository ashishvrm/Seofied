import { consistencyScore } from '../../../src/domain/citations/citations';
import { consistencyHistoryDataset } from '../../../src/domain/datasets/citationDatasets';
import { CitationSeed } from '../relational/citationSeed';
import { SeedContext } from '../SeedContext';
import type { DatasetSample } from './AnalyticsDatasetSeed';

/** The eleven months before the sample's current month (October). */
const PAST_MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
/** How far below today's score the clean-up started a year ago. */
const STARTING_GAP = 25;

/** A steady climb that ends just under the score the seeded listings produce today. */
export function citationSamples(): DatasetSample[] {
  const context = new SeedContext();
  const listings = new CitationSeed(context.sampleClientId, context).sampleListings();
  const current = consistencyScore(listings);
  const start = Math.max(0, current - STARTING_GAP);
  const lastPast = current - 2;
  const scores = PAST_MONTHS.map((_, index) => Math.round(start + ((lastPast - start) * index) / (PAST_MONTHS.length - 1)));
  return [{ definition: consistencyHistoryDataset, value: { months: PAST_MONTHS, scores } }];
}
