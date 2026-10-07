import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export type ListingKind = Database['public']['Enums']['listing_kind'];
export type ListingStatus = Database['public']['Enums']['listing_status'];

export const LISTING_KINDS: readonly ListingKind[] = ['clinic', 'department', 'practitioner'];
export const LISTING_KIND_LABELS: Record<ListingKind, string> = { clinic: 'Clinic', department: 'Department', practitioner: 'Practitioner' };
export const LISTING_STATUS_INFO: Record<ListingStatus, { label: string; color: PaletteColor }> = {
  verified: { label: 'Verified', color: 'success' },
  pending_verification: { label: 'Pending verification', color: 'chart-4' },
  suspended: { label: 'Suspended', color: 'danger' },
};

/** One Google Business Profile: a clinic, a department inside it, or an individual practitioner. */
export type BusinessListing = {
  id: string;
  name: string;
  kind: ListingKind;
  locationId: string | null;
  status: ListingStatus;
  rating: number;
  reviewCount: number;
  healthScore: number;
};

export type NewBusinessListing = Pick<BusinessListing, 'name' | 'kind' | 'locationId'>;
