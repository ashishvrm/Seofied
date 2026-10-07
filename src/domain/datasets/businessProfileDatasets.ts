import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { headlineKpiSchema } from './datasetSchemas';

/** Profile views, calls, directions and clicks from Google Business Profile performance reports. */
export const profilePerformanceDataset = clientDataset(
  'gbp.performance',
  z.object({
    kpis: z.array(headlineKpiSchema),
    months: z.array(z.string()),
    /** Monthly profile views from Google Search and from Maps. */
    viewsFromSearch: z.array(z.number().int().nonnegative()),
    viewsFromMaps: z.array(z.number().int().nonnegative()),
    actions: z.object({
      websiteClicks: z.number().int().nonnegative(),
      calls: z.number().int().nonnegative(),
      directions: z.number().int().nonnegative(),
      bookings: z.number().int().nonnegative(),
    }),
  }),
  'Google Business Profile performance',
);
