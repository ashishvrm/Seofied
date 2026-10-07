import { z } from 'zod';

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const WEEKDAY_LABELS: Record<Weekday, string> = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour time like 08:30');

export const dayHoursSchema = z.union([
  z.object({ day: z.enum(WEEKDAYS), closed: z.literal(true) }),
  z.object({ day: z.enum(WEEKDAYS), opens: timeSchema, closes: timeSchema }).refine((hours) => hours.opens < hours.closes, 'Closing must be after opening'),
]);

export type DayHours = z.infer<typeof dayHoursSchema>;

export const openingHoursSchema = z.array(dayHoursSchema).max(WEEKDAYS.length);

/** Attributes Google lets healthcare businesses show on their profile. */
export const PROFILE_ATTRIBUTES = [
  'Online appointments',
  'Accepts new patients',
  'Wheelchair accessible',
  'LGBTQ+ friendly',
  'Language: Spanish',
  'Women-led',
  'Free Wi-Fi',
  'Telehealth',
] as const;

export const DESCRIPTION_LIMIT = 750;
const STRONG_DESCRIPTION_LENGTH = 250;
const STRONG_ATTRIBUTE_COUNT = 6;

/** What a location shows on its public business profiles. */
export type LocationProfile = {
  locationId: string;
  businessName: string;
  primaryCategory: string;
  address: string;
  phone: string;
  website: string;
  description: string;
  openingHours: DayHours[];
  attributes: string[];
};

export type ProfileEdit = Pick<LocationProfile, 'primaryCategory' | 'description' | 'openingHours' | 'attributes'>;

export type CompletenessCheck = { label: string; isDone: boolean };

/** How complete a profile is: complete profiles get far more calls and direction requests. */
export function profileCompleteness(profile: LocationProfile): { score: number; checks: CompletenessCheck[] } {
  const daysWithHours = new Set(profile.openingHours.map((hours) => hours.day));
  const checks: CompletenessCheck[] = [
    { label: 'Business name & category', isDone: Boolean(profile.businessName.trim() && profile.primaryCategory.trim()) },
    { label: 'Address & phone', isDone: Boolean(profile.address.trim() && profile.phone.trim()) },
    { label: 'Hours for every day', isDone: WEEKDAYS.every((day) => daysWithHours.has(day)) },
    { label: `Description (${STRONG_DESCRIPTION_LENGTH}+ characters)`, isDone: profile.description.trim().length >= STRONG_DESCRIPTION_LENGTH },
    { label: `${STRONG_ATTRIBUTE_COUNT}+ attributes`, isDone: profile.attributes.length >= STRONG_ATTRIBUTE_COUNT },
    { label: 'Website or booking link', isDone: Boolean(profile.website.trim()) },
  ];
  return { score: Math.round((checks.filter((check) => check.isDone).length / checks.length) * 100), checks };
}

/** "08:00" → "8:00". */
export function formatHours(hours: DayHours): string {
  if ('closed' in hours) return 'Closed';
  const trim = (time: string) => time.replace(/^0/, '');
  return `${trim(hours.opens)} – ${trim(hours.closes)}`;
}
