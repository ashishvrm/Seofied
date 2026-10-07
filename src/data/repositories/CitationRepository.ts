import {
  fixRequestNote,
  type BusinessLocation,
  type CampaignStatus,
  type CitationCampaign,
  type CitationStatus,
  type DirectoryListing,
  type LocationDetails,
  type NewCitationCampaign,
} from '@/domain/citations/citations';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const LOCATION_COLUMNS = 'id, name, business_name, address, phone, website';
const LISTING_COLUMNS = 'id, location_id, directory_key, status, issue, fix_requested_at, checked_at';
const CAMPAIGN_COLUMNS =
  'id, name, location_id, location_name, campaign_type, status, owner_initials, due_date, citation_campaign_directories(id, directory_key, status, updated_at)';

type Tables = Database['public']['Tables'];
type LocationRow = Pick<Tables['business_locations']['Row'], 'id' | 'name' | 'business_name' | 'address' | 'phone' | 'website'>;
type ListingRow = Pick<Tables['directory_listings']['Row'], 'id' | 'location_id' | 'directory_key' | 'status' | 'issue' | 'fix_requested_at' | 'checked_at'>;
type CampaignRow = Pick<
  Tables['citation_campaigns']['Row'],
  'id' | 'name' | 'location_id' | 'location_name' | 'campaign_type' | 'status' | 'owner_initials' | 'due_date'
> & { citation_campaign_directories: Pick<Tables['citation_campaign_directories']['Row'], 'id' | 'directory_key' | 'status' | 'updated_at'>[] };

/** A client's locations, how each is listed across directories, and the campaigns fixing them. */
export class CitationRepository extends SupabaseRepository {
  async listLocations(clientId: string): Promise<BusinessLocation[]> {
    const rows = await this.required(
      'List business locations',
      this.supabase.from('business_locations').select(LOCATION_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.map(toLocation);
  }

  async addLocation(clientId: string, details: LocationDetails, position: number): Promise<BusinessLocation> {
    const row = await this.required(
      'Add business location',
      this.supabase
        .from('business_locations')
        .insert({ client_id: clientId, position, ...toLocationColumns(details) })
        .select(LOCATION_COLUMNS)
        .single(),
    );
    return toLocation(row);
  }

  async updateLocation(locationId: string, details: LocationDetails): Promise<BusinessLocation> {
    const row = await this.required(
      'Update business location',
      this.supabase.from('business_locations').update(toLocationColumns(details)).eq('id', locationId).select(LOCATION_COLUMNS).single(),
    );
    return toLocation(row);
  }

  async listListings(clientId: string): Promise<DirectoryListing[]> {
    const rows = await this.required('List directory listings', this.supabase.from('directory_listings').select(LISTING_COLUMNS).eq('client_id', clientId));
    return rows.map(toListing);
  }

  /** Sends fixes for the given listings; each waits as "pending" until the directory confirms it. */
  async requestFixes(listings: readonly Pick<DirectoryListing, 'id' | 'status'>[]): Promise<DirectoryListing[]> {
    const requestedAt = new Date().toISOString();
    const updated = await Promise.all(
      [...groupByStatus(listings)].map(([status, group]) =>
        this.required(
          'Request listing fixes',
          this.supabase
            .from('directory_listings')
            .update({ status: 'pending', issue: fixRequestNote(status), fix_requested_at: requestedAt })
            .in(
              'id',
              group.map((listing) => listing.id),
            )
            .select(LISTING_COLUMNS),
        ),
      ),
    );
    return updated.flat().map(toListing);
  }

  async listCampaigns(clientId: string): Promise<CitationCampaign[]> {
    const rows = await this.required(
      'List citation campaigns',
      this.supabase.from('citation_campaigns').select(CAMPAIGN_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.map(toCampaign);
  }

  async createCampaign(clientId: string, campaign: NewCitationCampaign): Promise<string> {
    return this.required(
      'Create citation campaign',
      this.supabase.rpc('create_citation_campaign', {
        p_client_id: clientId,
        p_name: campaign.name,
        p_location_id: campaign.locationId,
        p_campaign_type: campaign.type,
        p_status: campaign.status,
        p_owner_initials: campaign.ownerInitials,
        p_directory_keys: [...campaign.directoryKeys],
        ...(campaign.dueDate ? { p_due_date: campaign.dueDate } : {}),
      }),
    );
  }

  async updateCampaignStatus(campaignId: string, status: CampaignStatus): Promise<void> {
    await this.execute('Update citation campaign', this.supabase.from('citation_campaigns').update({ status }).eq('id', campaignId));
  }
}

/** Each problem gets its own note, so listings are updated one status at a time. */
function groupByStatus<TListing extends Pick<DirectoryListing, 'status'>>(listings: readonly TListing[]): Map<CitationStatus, TListing[]> {
  const groups = new Map<CitationStatus, TListing[]>();
  for (const listing of listings) groups.set(listing.status, [...(groups.get(listing.status) ?? []), listing]);
  return groups;
}

function toLocationColumns(details: LocationDetails) {
  return {
    name: details.name.trim(),
    business_name: details.businessName.trim(),
    address: details.address.trim(),
    phone: details.phone.trim(),
    website: details.website.trim(),
  };
}

function toLocation(row: LocationRow): BusinessLocation {
  return { id: row.id, name: row.name, businessName: row.business_name, address: row.address, phone: row.phone, website: row.website };
}

function toListing(row: ListingRow): DirectoryListing {
  return {
    id: row.id,
    locationId: row.location_id,
    directoryKey: row.directory_key,
    status: row.status,
    issue: row.issue,
    fixRequestedAt: row.fix_requested_at,
    checkedAt: row.checked_at,
  };
}

function toCampaign(row: CampaignRow): CitationCampaign {
  return {
    id: row.id,
    name: row.name,
    locationId: row.location_id,
    locationName: row.location_name,
    type: row.campaign_type,
    status: row.status,
    ownerInitials: row.owner_initials,
    dueDate: row.due_date,
    directories: row.citation_campaign_directories.map((directory) => ({
      id: directory.id,
      directoryKey: directory.directory_key,
      status: directory.status,
      updatedAt: directory.updated_at,
    })),
  };
}
