import type { Database } from '@/lib/supabase/database.types';

export type TrackingDevice = Database['public']['Enums']['tracking_device'];
export type CheckFrequency = Database['public']['Enums']['check_frequency'];

export type TrackedKeyword = {
  id: string;
  keyword: string;
  tags: string[];
  location: string;
  device: TrackingDevice;
  frequency: CheckFrequency;
  createdAt: string;
};

export type NewTrackedKeyword = Omit<TrackedKeyword, 'id' | 'createdAt'>;

export const TRACKING_DEVICES: readonly { value: TrackingDevice; label: string }[] = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'both', label: 'Both' },
];

export const CHECK_FREQUENCIES: readonly { value: CheckFrequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const TRACKING_LOCATIONS = ['New York, NY', 'United States', 'Los Angeles, CA', 'London, UK'] as const;

/** Keywords allowed per client unless the workspace plan raises it (Settings → Plan). */
export const DEFAULT_KEYWORD_LIMIT = 5000;
export const MAX_KEYWORD_LENGTH = 200;

export const MAX_KEYWORD_TAGS = 8;
export const MAX_TAG_LENGTH = 40;

/** A tag as stored: trimmed, single-spaced and capped in length. */
export function normalizeTag(tag: string): string {
  return tag.trim().replace(/\s+/g, ' ').slice(0, MAX_TAG_LENGTH);
}

/** Adds a tag unless it's empty, already there (any case) or the keyword has the most it can hold. */
export function withTag(tags: readonly string[], tag: string): string[] {
  const normalized = normalizeTag(tag);
  if (!normalized || tags.length >= MAX_KEYWORD_TAGS || tags.some((existing) => existing.toLowerCase() === normalized.toLowerCase())) return [...tags];
  return [...tags, normalized];
}

/** Keywords typed or pasted one per line or comma-separated, lower-cased and de-duplicated. */
export function parseKeywordList(text: string): string[] {
  const keywords = text
    .split(/[,\n]/)
    .map((keyword) => keyword.trim().toLowerCase().replace(/\s+/g, ' '))
    .filter((keyword) => keyword.length > 0 && keyword.length <= MAX_KEYWORD_LENGTH);
  return [...new Set(keywords)];
}

export function deviceLabel(device: TrackingDevice): string {
  return TRACKING_DEVICES.find((entry) => entry.value === device)?.label ?? device;
}

export function frequencyLabel(frequency: CheckFrequency): string {
  return CHECK_FREQUENCIES.find((entry) => entry.value === frequency)?.label ?? frequency;
}
