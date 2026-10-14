import { describe, expect, it } from 'vitest';
import {
  campaignProgress,
  consistencyScore,
  countByStatus,
  fixActionFor,
  fixRequestNote,
  needsFix,
  suggestedCampaignDirectories,
  type DirectoryListing,
} from './citations';
import { DIRECTORY_CATALOG, directoryOf, findDirectory } from './directoryCatalog';

const listing = (directoryKey: string, status: DirectoryListing['status']): DirectoryListing => ({
  id: directoryKey,
  locationId: 'loc',
  directoryKey,
  status,
  issue: '',
  fixRequestedAt: null,
  checkedAt: '2026-10-01',
});

describe('directory catalogue', () => {
  it('has unique keys and authorities within 0–100', () => {
    expect(new Set(DIRECTORY_CATALOG.map((directory) => directory.key)).size).toBe(DIRECTORY_CATALOG.length);
    for (const directory of DIRECTORY_CATALOG) {
      expect(directory.authority).toBeGreaterThan(0);
      expect(directory.authority).toBeLessThanOrEqual(100);
    }
  });

  it('gives retired directories a readable stand-in instead of throwing', () => {
    expect(findDirectory('retired_site')).toBeUndefined();
    expect(directoryOf('retired_site')).toEqual({ key: 'retired_site', name: 'Retired site', category: 'Directory', authority: 0 });
    expect(directoryOf('google_business_profile').name).toBe('Google Business Profile');
  });
});

describe('consistencyScore', () => {
  it('weights accurate listings by authority and counts pending fixes half', () => {
    const [strong, weak] = [DIRECTORY_CATALOG[0], DIRECTORY_CATALOG.at(-1)!];
    const expected = Math.round(((strong.authority + weak.authority / 2) / (strong.authority + weak.authority)) * 100);
    expect(consistencyScore([listing(strong.key, 'accurate'), listing(weak.key, 'pending')])).toBe(expected);
  });

  it('is zero with no listings and ignores retired directories', () => {
    expect(consistencyScore([])).toBe(0);
    expect(consistencyScore([listing('retired_site', 'accurate')])).toBe(0);
    expect(consistencyScore([listing('retired_site', 'missing'), listing('google_business_profile', 'accurate')])).toBe(100);
  });
});

describe('fixes', () => {
  it('knows which statuses need a fix and what the fix is called', () => {
    expect(needsFix({ status: 'accurate' })).toBe(false);
    expect(needsFix({ status: 'pending' })).toBe(false);
    expect(fixActionFor('duplicate')).toBe('Remove duplicate');
    expect(fixRequestNote('missing')).toBe('Listing submitted · verifying');
    expect(fixRequestNote('accurate')).toBe('Verifying');
  });

  it('counts listings by status, including empty statuses', () => {
    expect(countByStatus([listing('a', 'accurate'), listing('b', 'accurate'), listing('c', 'missing')])).toEqual({
      accurate: 2,
      pending: 0,
      inconsistent: 0,
      duplicate: 0,
      missing: 1,
    });
  });
});

describe('campaigns', () => {
  it('reports progress', () => {
    const directories = [
      { id: '1', directoryKey: 'a', status: 'live' as const, updatedAt: '' },
      { id: '2', directoryKey: 'b', status: 'submitted' as const, updatedAt: '' },
      { id: '3', directoryKey: 'c', status: 'draft' as const, updatedAt: '' },
    ];
    expect(campaignProgress({ directories })).toEqual({ live: 1, submitted: 1, total: 3, livePercent: 33 });
    expect(campaignProgress({ directories: [] }).livePercent).toBe(0);
  });

  it('suggests directories per campaign type', () => {
    const listings = [listing('google_business_profile', 'accurate'), listing('apple_business_connect', 'inconsistent'), listing('tomtom', 'missing')];
    expect(suggestedCampaignDirectories('clean_up', listings)).toEqual(['apple_business_connect']);
    const build = suggestedCampaignDirectories('build', listings);
    expect(build).toContain('tomtom');
    expect(build).not.toContain('google_business_profile');
    expect(build).not.toContain('apple_business_connect');
    expect(suggestedCampaignDirectories('aggregators', listings).every((key) => directoryOf(key).category === 'Aggregator')).toBe(true);
  });
});
