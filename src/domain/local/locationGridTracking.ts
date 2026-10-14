import { z } from 'zod';
import type { GridScan } from '../datasets/localDatasets';
import { clientSetting } from '../settings/SettingDefinition';
import { GRID_SIZES, GRID_SPACINGS_MILES, gridTrackingSchema, MAX_GRID_KEYWORDS, monthlyGridPoints, type GridTracking } from './localGridTracking';

/** Each business location's own grid: keywords, geometry, centre and cadence, keyed by location id. */
export const locationGridTrackingSetting = clientSetting('local.gridTrackingByLocation', z.record(z.uuid(), gridTrackingSchema), {});

export type LocationGridTracking = Record<string, GridTracking>;

export type ResolvedTracking = {
  tracking: GridTracking | null;
  /** Where it came from: saved for this location, the client's original single grid, the latest scans, or nothing yet. */
  origin: 'saved' | 'original' | 'scans' | 'none';
};

type LocationRef = { id: string; isFirst: boolean; address: string };

/**
 * The grid a location uses. Before locations had their own grids the client had one, which now
 * belongs to its first location; a location scanned but never configured takes its settings from the scans.
 */
export function trackingForLocation(location: LocationRef, saved: LocationGridTracking, original: GridTracking, scans: readonly GridScan[]): ResolvedTracking {
  const own = saved[location.id];
  if (own) return { tracking: own, origin: 'saved' };
  if (location.isFirst) return { tracking: original, origin: 'original' };
  const fromScans = trackingFromScans(scansForLocation(scans, location), location.address);
  return fromScans ? { tracking: fromScans, origin: 'scans' } : { tracking: null, origin: 'none' };
}

/** Scans centred on a location; older scans without a location belong to the first one. */
export function scansForLocation(scans: readonly GridScan[], location: Pick<LocationRef, 'id' | 'isFirst'>): GridScan[] {
  return scans.filter((scan) => scan.locationId === location.id || (scan.locationId === null && location.isFirst));
}

/** A starting grid for a location that has none: the client's usual settings, centred on its address once the map is clicked. */
export function draftForLocation(template: GridTracking, address: string): GridTracking {
  return { ...template, center: { ...template.center, label: address || template.center.label } };
}

/** Grid points a month used by every location except one (the plan's quota covers them all). */
export function otherLocationsMonthlyPoints(trackings: readonly { locationId: string; tracking: GridTracking | null }[], exceptLocationId: string): number {
  return trackings
    .filter((entry) => entry.locationId !== exceptLocationId && entry.tracking)
    .reduce((total, entry) => total + (entry.tracking ? monthlyGridPoints(entry.tracking) : 0), 0);
}

function trackingFromScans(scans: readonly GridScan[], address: string): GridTracking | null {
  const [first] = scans;
  if (!first) return null;
  const gridSize = GRID_SIZES.find((size) => size === first.gridSize);
  const spacingMiles = GRID_SPACINGS_MILES.find((spacing) => spacing === first.spacingMiles);
  if (!gridSize || !spacingMiles) return null;
  return {
    keywords: [...new Set(scans.map((scan) => scan.keyword))].slice(0, MAX_GRID_KEYWORDS),
    gridSize,
    spacingMiles,
    center: { label: address || 'Scanned centre', ...first.center },
    frequency: 'weekly',
    device: 'mobile',
  };
}
