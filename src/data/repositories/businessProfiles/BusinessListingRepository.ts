import type { BusinessListing, NewBusinessListing } from '@/domain/businessProfiles/businessListings';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const LISTING_COLUMNS = 'id, name, kind, location_id, status, rating, review_count, health_score';

type ListingRow = Pick<
  Database['public']['Tables']['business_listings']['Row'],
  'id' | 'name' | 'kind' | 'location_id' | 'status' | 'rating' | 'review_count' | 'health_score'
>;

/** The Google Business Profiles managed for the client. */
export class BusinessListingRepository extends SupabaseRepository {
  async list(clientId: string): Promise<BusinessListing[]> {
    const rows = await this.required(
      'List business listings',
      this.supabase.from('business_listings').select(LISTING_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.map(toListing);
  }

  /** A new listing starts unverified; Google verifies it by postcard, call or video. */
  async add(clientId: string, listing: NewBusinessListing, position: number): Promise<BusinessListing> {
    const row = await this.required(
      'Add business listing',
      this.supabase
        .from('business_listings')
        .insert({
          client_id: clientId,
          name: listing.name.trim(),
          kind: listing.kind,
          location_id: listing.locationId,
          status: 'pending_verification',
          position,
        })
        .select(LISTING_COLUMNS)
        .single(),
    );
    return toListing(row);
  }

  async remove(listingId: string): Promise<void> {
    await this.execute('Disconnect business listing', this.supabase.from('business_listings').delete().eq('id', listingId));
  }
}

function toListing(row: ListingRow): BusinessListing {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    locationId: row.location_id,
    status: row.status,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    healthScore: row.health_score,
  };
}
