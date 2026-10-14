import { describe, expect, it } from 'vitest';
import type { GridScan } from '../datasets/localDatasets';
import { gridTrackingSchema, monthlyGridPoints, type GridTracking } from './localGridTracking';
import { draftForLocation, locationGridTrackingSetting, otherLocationsMonthlyPoints, scansForLocation, trackingForLocation } from './locationGridTracking';

const FIRST = '11111111-1111-4111-8111-111111111111';
const SECOND = '22222222-2222-4222-8222-222222222222';

const original: GridTracking = {
  keywords: ['dentist near me'],
  gridSize: 7,
  spacingMiles: 1,
  center: { label: 'Main St', latitude: 40, longitude: -73 },
  frequency: 'weekly',
  device: 'mobile',
};

const scan = (overrides: Partial<GridScan>): GridScan =>
  ({ keyword: 'dentist', gridSize: 5, spacingMiles: 2, center: { latitude: 41, longitude: -74 }, ranks: [], locationId: null, ...overrides }) as GridScan;

const first = { id: FIRST, isFirst: true, address: '1 Main St' };
const second = { id: SECOND, isFirst: false, address: '9 Elm St' };

describe('trackingForLocation', () => {
  it('prefers the grid saved for the location', () => {
    const saved = { [SECOND]: { ...original, gridSize: 9 as const } };
    expect(trackingForLocation(second, saved, original, [])).toEqual({ tracking: saved[SECOND], origin: 'saved' });
  });

  it('gives the client’s original grid to the first location', () => {
    expect(trackingForLocation(first, {}, original, [])).toEqual({ tracking: original, origin: 'original' });
  });

  it('derives settings from scans for a location never configured', () => {
    const resolved = trackingForLocation(second, {}, original, [
      scan({ locationId: SECOND, keyword: 'dentist' }),
      scan({ locationId: SECOND, keyword: 'dentist' }),
      scan({ locationId: SECOND, keyword: 'orthodontist' }),
    ]);
    expect(resolved.origin).toBe('scans');
    expect(resolved.tracking).toMatchObject({
      keywords: ['dentist', 'orthodontist'],
      gridSize: 5,
      spacingMiles: 2,
      center: { label: '9 Elm St', latitude: 41, longitude: -74 },
    });
    expect(gridTrackingSchema.safeParse(resolved.tracking).success).toBe(true);
  });

  it('ignores scans with a geometry the form can’t represent', () => {
    expect(trackingForLocation(second, {}, original, [scan({ locationId: SECOND, gridSize: 4 })])).toEqual({ tracking: null, origin: 'none' });
  });

  it('has nothing for a new location', () => {
    expect(trackingForLocation(second, {}, original, [])).toEqual({ tracking: null, origin: 'none' });
  });
});

describe('scansForLocation', () => {
  it('gives scans without a location to the first location only', () => {
    const legacy = scan({ locationId: null });
    const own = scan({ locationId: SECOND });
    expect(scansForLocation([legacy, own], first)).toEqual([legacy]);
    expect(scansForLocation([legacy, own], second)).toEqual([own]);
  });
});

describe('draftForLocation', () => {
  it('copies the template and labels the centre with the address', () => {
    expect(draftForLocation(original, '9 Elm St').center).toEqual({ ...original.center, label: '9 Elm St' });
    expect(draftForLocation(original, '').center.label).toBe('Main St');
  });
});

describe('otherLocationsMonthlyPoints', () => {
  it('sums every other configured location', () => {
    const daily: GridTracking = { ...original, frequency: 'daily' };
    const trackings = [
      { locationId: FIRST, tracking: original },
      { locationId: SECOND, tracking: daily },
      { locationId: 'unconfigured', tracking: null },
    ];
    expect(otherLocationsMonthlyPoints(trackings, FIRST)).toBe(monthlyGridPoints(daily));
    expect(otherLocationsMonthlyPoints(trackings, 'none')).toBe(monthlyGridPoints(original) + monthlyGridPoints(daily));
  });
});

describe('locationGridTrackingSetting', () => {
  it('only accepts location ids that are UUIDs', () => {
    expect(locationGridTrackingSetting.schema.safeParse({ [FIRST]: original }).success).toBe(true);
    expect(locationGridTrackingSetting.schema.safeParse({ 'not-a-uuid': original }).success).toBe(false);
  });
});
