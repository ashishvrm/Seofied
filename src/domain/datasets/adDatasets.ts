import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { isoDateSchema } from './datasetSchemas';

const AD_SOURCE = 'Paid search estimates';

const spendSeriesSchema = z.object({
  domain: z.string(),
  isClient: z.boolean(),
  /** Estimated monthly spend in dollars, one value per month. */
  monthlySpend: z.array(z.number().nonnegative()),
});

export type SpendSeries = z.infer<typeof spendSeriesSchema>;

/** Estimated ad spend for the client and its competitors, where clicks come from and how much overlaps free rankings. */
export const adOverviewDataset = clientDataset(
  'ads.overview',
  z.object({
    months: z.array(z.string()),
    spend: z.array(spendSeriesSchema).min(1),
    monthlyClicks: z.object({ organic: z.number().int().nonnegative(), paid: z.number().int().nonnegative() }),
    /** Keywords the client pays for while already ranking in the top three for free. */
    overlap: z.object({
      topThreeKeywords: z.number().int().nonnegative(),
      numberOneKeywords: z.number().int().nonnegative(),
      monthlySavings: z.number().nonnegative(),
    }),
  }),
  AD_SOURCE,
);

const paidKeywordSchema = z.object({
  keyword: z.string(),
  costPerClick: z.number().nonnegative(),
  monthlySearches: z.number().int().nonnegative(),
  /** Competitor domains seen bidding on the keyword. */
  competitorAdvertisers: z.array(z.string()),
  /** Whether the client runs ads on it too. */
  clientAdvertises: z.boolean(),
  /** The client's own free (organic) position; null when it doesn't rank in the top 100. */
  organicPosition: z.number().int().positive().nullable(),
  isBrand: z.boolean(),
});

export type PaidKeyword = z.infer<typeof paidKeywordSchema>;

/** Keywords with ads on them: what a click costs, who bids, and where the client ranks for free. */
export const paidKeywordsDataset = clientDataset('ads.keywords', z.object({ items: z.array(paidKeywordSchema) }), AD_SOURCE);

const competitorAdSchema = z.object({
  domain: z.string(),
  headline: z.string(),
  description: z.string(),
  firstSeen: isoDateSchema,
  keyword: z.string(),
});

export type CompetitorAd = z.infer<typeof competitorAdSchema>;

/** Ad copy competitors are running now. */
export const competitorAdsDataset = clientDataset('ads.competitorAds', z.object({ items: z.array(competitorAdSchema) }), 'Ad library scans');
