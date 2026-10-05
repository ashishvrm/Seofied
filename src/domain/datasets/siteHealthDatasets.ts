import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { chartEventSchema, isoDateSchema } from './datasetSchemas';

/** The latest site crawl: score, size and how the score moved week by week. */
export const siteHealthCrawlDataset = clientDataset(
  'siteHealth.crawl',
  z.object({
    crawledOn: isoDateSchema,
    pagesCrawled: z.number().int().nonnegative(),
    score: z.number().min(0).max(100),
    targetScore: z.number().min(0).max(100),
    weeks: z.array(z.string()),
    weeklyScores: z.array(z.number()),
    events: z.array(chartEventSchema),
    trendInsight: z.string(),
  }),
  'the site crawler',
);

/** Health per technical area against the industry median. */
export const siteHealthAreasDataset = clientDataset(
  'siteHealth.areas',
  z.object({
    areas: z.array(z.object({ name: z.string(), score: z.number(), industryMedian: z.number() })),
    insight: z.string(),
  }),
  'the site crawler',
);
