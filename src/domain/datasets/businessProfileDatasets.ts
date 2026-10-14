import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import type { DatasetValue } from './DatasetDefinition';
import { headlineKpiSchema } from './datasetSchemas';

const profileActionsSchema = z.object({
  websiteClicks: z.number().int().nonnegative(),
  calls: z.number().int().nonnegative(),
  directions: z.number().int().nonnegative(),
  bookings: z.number().int().nonnegative(),
});

/** Profile views, calls, directions and clicks from Google Business Profile performance reports. */
export const profilePerformanceDataset = clientDataset(
  'gbp.performance',
  z.object({
    kpis: z.array(headlineKpiSchema),
    months: z.array(z.string()),
    /** Monthly profile views from Google Search and from Maps. */
    viewsFromSearch: z.array(z.number().int().nonnegative()),
    viewsFromMaps: z.array(z.number().int().nonnegative()),
    actions: profileActionsSchema,
    /** The same numbers for each location (by business location id); the top level is all locations together. */
    byLocation: z
      .array(
        z.object({
          locationId: z.string(),
          kpis: z.array(headlineKpiSchema),
          viewsFromSearch: z.array(z.number().int().nonnegative()),
          viewsFromMaps: z.array(z.number().int().nonnegative()),
          actions: profileActionsSchema,
        }),
      )
      .default([]),
  }),
  'Google Business Profile performance',
);

export type ProfilePerformance = DatasetValue<typeof profilePerformanceDataset>;

/** All locations together, one location's slice, or null when that location has no synced numbers yet. */
export function performanceForLocation(performance: ProfilePerformance, locationId: string | null): ProfilePerformance | null {
  if (!locationId) return performance;
  const slice = performance.byLocation.find((entry) => entry.locationId === locationId);
  return slice ? { ...performance, ...slice, byLocation: [] } : null;
}
