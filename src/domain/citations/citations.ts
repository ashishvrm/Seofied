import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { DIRECTORY_CATALOG, findDirectory } from './directoryCatalog';

export type CitationStatus = Database['public']['Enums']['citation_status'];
export type CampaignDirectoryStatus = Database['public']['Enums']['campaign_directory_status'];
export type CampaignType = Database['public']['Enums']['citation_campaign_type'];
export type CampaignStatus = Database['public']['Enums']['campaign_status'];

/** A client location's master details: what every directory should show. */
export type BusinessLocation = {
  id: string;
  name: string;
  businessName: string;
  address: string;
  phone: string;
  website: string;
};

export type LocationDetails = Omit<BusinessLocation, 'id'>;

/** How one directory lists one location. */
export type DirectoryListing = {
  id: string;
  locationId: string;
  directoryKey: string;
  status: CitationStatus;
  issue: string;
  fixRequestedAt: string | null;
  checkedAt: string;
};

export type CampaignDirectory = { id: string; directoryKey: string; status: CampaignDirectoryStatus; updatedAt: string };

export type CitationCampaign = {
  id: string;
  name: string;
  locationId: string | null;
  locationName: string;
  type: CampaignType;
  status: CampaignStatus;
  ownerInitials: string;
  dueDate: string | null;
  directories: CampaignDirectory[];
};

export type NewCitationCampaign = {
  name: string;
  locationId: string;
  locationName: string;
  type: CampaignType;
  status: Extract<CampaignStatus, 'draft' | 'in_progress'>;
  ownerInitials: string;
  dueDate: string | null;
  directoryKeys: readonly string[];
};

export const CITATION_STATUSES: readonly CitationStatus[] = ['accurate', 'pending', 'inconsistent', 'duplicate', 'missing'];

export const CITATION_STATUS_INFO: Record<CitationStatus, { label: string; color: PaletteColor }> = {
  accurate: { label: 'Accurate', color: 'success' },
  pending: { label: 'Pending', color: 'chart-4' },
  inconsistent: { label: 'Inconsistent', color: 'chart-2' },
  duplicate: { label: 'Duplicate', color: 'danger' },
  missing: { label: 'Missing', color: 'chart-5' },
};

export const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = { build: 'Build', clean_up: 'Clean-up', aggregators: 'Aggregators' };

export const CAMPAIGN_STATUS_INFO: Record<CampaignStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'Draft', color: 'muted' },
  in_progress: { label: 'In progress', color: 'chart-2' },
  complete: { label: 'Complete', color: 'success' },
};

export const CAMPAIGN_DIRECTORY_STATUS_INFO: Record<CampaignDirectoryStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'To do', color: 'muted' },
  submitted: { label: 'Submitted', color: 'chart-4' },
  live: { label: 'Live', color: 'success' },
};

/** What fixing a listing means for each problem; accurate and pending listings need nothing. */
const FIX_ACTIONS: Partial<Record<CitationStatus, string>> = {
  inconsistent: 'Send fix',
  duplicate: 'Remove duplicate',
  missing: 'Submit listing',
};

/** What a listing says while a fix is being verified by the directory. */
const FIX_REQUEST_NOTES: Partial<Record<CitationStatus, string>> = {
  inconsistent: 'Correction sent · verifying',
  duplicate: 'Removal requested · verifying',
  missing: 'Listing submitted · verifying',
};

export function fixRequestNote(status: CitationStatus): string {
  return FIX_REQUEST_NOTES[status] ?? 'Verifying';
}

export function fixActionFor(status: CitationStatus): string | null {
  return FIX_ACTIONS[status] ?? null;
}

export function needsFix(listing: Pick<DirectoryListing, 'status'>): boolean {
  return fixActionFor(listing.status) !== null;
}

/**
 * How consistently a location is listed, 0–100: the authority-weighted share of directories that
 * show the right details. A fix that's been sent but not yet verified counts half. Directories no
 * longer in the catalogue are left out rather than breaking the score.
 */
export function consistencyScore(listings: readonly Pick<DirectoryListing, 'directoryKey' | 'status'>[]): number {
  let earned = 0;
  let possible = 0;
  for (const listing of listings) {
    const authority = findDirectory(listing.directoryKey)?.authority;
    if (!authority) continue;
    possible += authority;
    if (listing.status === 'accurate') earned += authority;
    if (listing.status === 'pending') earned += authority / 2;
  }
  return possible ? Math.round((earned / possible) * 100) : 0;
}

export function countByStatus(listings: readonly Pick<DirectoryListing, 'status'>[]): Record<CitationStatus, number> {
  const counts = Object.fromEntries(CITATION_STATUSES.map((status) => [status, 0])) as Record<CitationStatus, number>;
  for (const listing of listings) counts[listing.status] += 1;
  return counts;
}

export function campaignProgress(campaign: Pick<CitationCampaign, 'directories'>): { live: number; submitted: number; total: number; livePercent: number } {
  const live = campaign.directories.filter((directory) => directory.status === 'live').length;
  const submitted = campaign.directories.filter((directory) => directory.status === 'submitted').length;
  const total = campaign.directories.length;
  return { live, submitted, total, livePercent: total ? Math.round((live / total) * 100) : 0 };
}

/**
 * The directories a new campaign starts with for one location's listings: a clean-up fixes what's
 * wrong, a build adds every directory the location isn't on yet, an aggregator push covers the
 * data aggregators that feed hundreds of smaller sites.
 */
export function suggestedCampaignDirectories(type: CampaignType, listings: readonly DirectoryListing[]): string[] {
  if (type === 'clean_up')
    return listings.filter((listing) => listing.status === 'inconsistent' || listing.status === 'duplicate').map((listing) => listing.directoryKey);
  if (type === 'aggregators') return DIRECTORY_CATALOG.filter((directory) => directory.category === 'Aggregator').map((directory) => directory.key);
  const listed = new Set(listings.filter((listing) => listing.status !== 'missing').map((listing) => listing.directoryKey));
  return DIRECTORY_CATALOG.filter((directory) => !listed.has(directory.key)).map((directory) => directory.key);
}
