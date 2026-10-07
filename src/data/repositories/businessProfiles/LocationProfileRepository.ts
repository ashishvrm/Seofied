import { openingHoursSchema, type LocationProfile, type ProfileEdit } from '@/domain/businessProfiles/locationProfile';
import type { Database } from '@/lib/supabase/database.types';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { SupabaseRepository } from '../SupabaseRepository';

const PROFILE_COLUMNS = 'id, business_name, primary_category, address, phone, website, description, opening_hours, attributes';

type ProfileRow = Pick<
  Database['public']['Tables']['business_locations']['Row'],
  'id' | 'business_name' | 'primary_category' | 'address' | 'phone' | 'website' | 'description' | 'opening_hours' | 'attributes'
>;

/** Each location's public profile: category, description, opening hours and attributes. */
export class LocationProfileRepository extends SupabaseRepository {
  async list(clientId: string): Promise<LocationProfile[]> {
    const rows = await this.required(
      'List location profiles',
      this.supabase.from('business_locations').select(PROFILE_COLUMNS).eq('client_id', clientId).order('position'),
    );
    return rows.map(toProfile);
  }

  async save(locationId: string, edit: ProfileEdit): Promise<LocationProfile> {
    const row = await this.required(
      'Save location profile',
      this.supabase
        .from('business_locations')
        .update({
          primary_category: edit.primaryCategory.trim(),
          description: edit.description.trim(),
          opening_hours: openingHoursSchema.parse(edit.openingHours),
          attributes: [...edit.attributes],
        })
        .eq('id', locationId)
        .select(PROFILE_COLUMNS)
        .single(),
    );
    return toProfile(row);
  }
}

function toProfile(row: ProfileRow): LocationProfile {
  const hours = openingHoursSchema.safeParse(row.opening_hours);
  if (!hours.success) clientLogger.warn('Stored opening hours are invalid; showing none', { locationId: row.id });
  return {
    locationId: row.id,
    businessName: row.business_name,
    primaryCategory: row.primary_category,
    address: row.address,
    phone: row.phone,
    website: row.website,
    description: row.description,
    openingHours: hours.success ? hours.data : [],
    attributes: row.attributes,
  };
}
