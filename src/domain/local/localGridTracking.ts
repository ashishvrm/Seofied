import { z } from 'zod';
import { clientSetting } from '../settings/SettingDefinition';

export const GRID_SIZES = [3, 5, 7, 9, 13] as const;
export const GRID_SPACINGS_MILES = [0.5, 1, 2, 5] as const;
export const GRID_SCAN_FREQUENCIES = ['weekly', 'daily', 'monthly'] as const;
export const GRID_DEVICES = ['mobile', 'desktop'] as const;
export const MAX_GRID_KEYWORDS = 10;
export const DEFAULT_GRID_POINT_LIMIT = 2500;

export type GridScanFrequency = (typeof GRID_SCAN_FREQUENCIES)[number];

/** Average scans per month for each frequency. */
const SCANS_PER_MONTH: Record<GridScanFrequency, number> = { weekly: 4.3, daily: 30, monthly: 1 };

export const coordinateSchema = z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) });

export type Coordinate = z.infer<typeof coordinateSchema>;

export const gridTrackingSchema = z.object({
  keywords: z.array(z.string().trim().min(1).max(120)).min(1).max(MAX_GRID_KEYWORDS),
  gridSize: z.literal(GRID_SIZES),
  spacingMiles: z.literal(GRID_SPACINGS_MILES),
  center: coordinateSchema.extend({ label: z.string().trim().min(1).max(160) }),
  frequency: z.enum(GRID_SCAN_FREQUENCIES),
  device: z.enum(GRID_DEVICES),
});

export type GridTracking = z.infer<typeof gridTrackingSchema>;

/** What the local rank grid scans: keywords, grid geometry, where it's centred and how often. */
export const gridTrackingSetting = clientSetting('local.gridTracking', gridTrackingSchema, {
  keywords: ['online doctor', 'urgent care near me', 'therapist near me'],
  gridSize: 7,
  spacingMiles: 1,
  center: { label: 'Midtown Manhattan, New York, NY', latitude: 40.754, longitude: -73.984 },
  frequency: 'weekly',
  device: 'mobile',
});

/** How many grid points the plan allows each month across all keywords. */
export const gridPointLimitSetting = clientSetting('local.gridPointLimit', z.number().int().positive(), DEFAULT_GRID_POINT_LIMIT);

/** Grid points the tracking uses in a month: points × keywords × scans. */
export function monthlyGridPoints(tracking: Pick<GridTracking, 'gridSize' | 'keywords' | 'frequency'>): number {
  return Math.round(tracking.gridSize * tracking.gridSize * tracking.keywords.length * SCANS_PER_MONTH[tracking.frequency]);
}
