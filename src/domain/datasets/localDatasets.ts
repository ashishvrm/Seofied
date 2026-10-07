import { z } from 'zod';
import { coordinateSchema } from '../local/localGridTracking';
import { clientDataset } from './DatasetDefinition';

const gridScanSchema = z.object({
  keyword: z.string(),
  scannedAt: z.string(),
  gridSize: z.number().int().positive(),
  spacingMiles: z.number().positive(),
  center: coordinateSchema,
  /** Map rank at each point, row by row from the north-west corner; null when not in the top 20. */
  ranks: z.array(z.number().int().positive().nullable()),
});

export type GridScan = z.infer<typeof gridScanSchema>;

/** The latest map-pack scan for each tracked local keyword. */
export const rankGridDataset = clientDataset(
  'local.rankGrid',
  z.object({ scans: z.array(gridScanSchema).refine((scans) => scans.every((scan) => scan.ranks.length === scan.gridSize * scan.gridSize)) }),
  'Local grid scans',
);

const marketRankSchema = z.object({
  city: z.string(),
  averageRank: z.number().positive(),
  /** Places gained since last month; negative means the client slipped. */
  change: z.number(),
});

export type MarketRank = z.infer<typeof marketRankSchema>;

/** Average map rank in each city the client serves, with the change since last month. */
export const marketRanksDataset = clientDataset(
  'local.markets',
  z.object({ markets: z.array(marketRankSchema), insight: z.string() }),
  'Local grid scans',
);

/** How accurate the client's business details are across directories. */
export const listingAccuracyDataset = clientDataset(
  'local.listingAccuracy',
  z.object({ accurate: z.number().int().nonnegative(), inconsistent: z.number().int().nonnegative(), missing: z.number().int().nonnegative() }),
  'Directory scan',
);

/** Average star rating over the last year. */
export const reviewRatingTrendDataset = clientDataset(
  'local.reviewRating',
  z.object({ months: z.array(z.string()), ratings: z.array(z.number().min(1).max(5)), insight: z.string() }),
  'Business profiles',
);
