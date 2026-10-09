export const FUNNEL_STAGE_KEYS = ['tofu', 'mofu', 'bofu'] as const;
export type FunnelStageKey = (typeof FUNNEL_STAGE_KEYS)[number];

export const FUNNEL_STAGE_LABELS: Record<FunnelStageKey, { short: string; name: string; description: string }> = {
  tofu: { short: 'TOFU', name: 'Awareness', description: 'People discovering the brand: searches, impressions, profile views.' },
  mofu: { short: 'MOFU', name: 'Consideration', description: 'People engaging: clicks, visits, website taps from Maps.' },
  bofu: { short: 'BOFU', name: 'Conversion', description: 'People acting: conversions, calls, directions, bookings.' },
};

export const FUNNEL_METRIC_SOURCES = ['searchConsole', 'ga4', 'businessProfile', 'reviews'] as const;
export type FunnelMetricSource = (typeof FUNNEL_METRIC_SOURCES)[number];

export const FUNNEL_METRIC_SOURCE_LABELS: Record<FunnelMetricSource, string> = {
  searchConsole: 'Search Console',
  ga4: 'Google Analytics 4',
  businessProfile: 'Business Profile',
  reviews: 'Reviews',
};

export type FunnelMetricDefinition = {
  key: string;
  label: string;
  source: FunnelMetricSource;
  /** Where in a marketing funnel the metric usually sits. */
  typicalStage: FunnelStageKey;
  description: string;
};

/** Every count a funnel stage can be built from. Keys are stored in saved funnels, so never rename one. */
export const FUNNEL_METRICS = [
  {
    key: 'searchConsole.impressions',
    label: 'Search impressions',
    source: 'searchConsole',
    typicalStage: 'tofu',
    description: 'Times the site appeared in Google results.',
  },
  {
    key: 'searchConsole.clicks',
    label: 'Search clicks',
    source: 'searchConsole',
    typicalStage: 'mofu',
    description: 'Clicks from Google results to the site.',
  },
  { key: 'ga4.users', label: 'Website users', source: 'ga4', typicalStage: 'tofu', description: 'People who visited the site.' },
  { key: 'ga4.sessions', label: 'Website sessions', source: 'ga4', typicalStage: 'mofu', description: 'Visits to the site.' },
  {
    key: 'ga4.conversions',
    label: 'Conversions (key events)',
    source: 'ga4',
    typicalStage: 'bofu',
    description: 'Key events completed: forms, sign-ups, purchases.',
  },
  {
    key: 'businessProfile.views',
    label: 'Profile views',
    source: 'businessProfile',
    typicalStage: 'tofu',
    description: 'Views of the Google Business Profiles on Search and Maps.',
  },
  {
    key: 'businessProfile.websiteClicks',
    label: 'Website clicks from profiles',
    source: 'businessProfile',
    typicalStage: 'mofu',
    description: 'Taps on “Website” in the profiles.',
  },
  { key: 'businessProfile.calls', label: 'Calls from profiles', source: 'businessProfile', typicalStage: 'bofu', description: 'Taps on “Call”.' },
  { key: 'businessProfile.directions', label: 'Direction requests', source: 'businessProfile', typicalStage: 'bofu', description: 'Taps on “Directions”.' },
  {
    key: 'businessProfile.bookings',
    label: 'Bookings from profiles',
    source: 'businessProfile',
    typicalStage: 'bofu',
    description: 'Bookings made from the profiles.',
  },
  { key: 'reviews.new', label: 'New reviews', source: 'reviews', typicalStage: 'bofu', description: 'Reviews customers left in the period (advocacy).' },
] as const satisfies readonly FunnelMetricDefinition[];

export type FunnelMetricKey = (typeof FUNNEL_METRICS)[number]['key'];

const METRICS_BY_KEY = new Map<string, FunnelMetricDefinition>(FUNNEL_METRICS.map((metric) => [metric.key, metric]));

export function findFunnelMetric(key: string): FunnelMetricDefinition | undefined {
  return METRICS_BY_KEY.get(key);
}

export function isFunnelMetricKey(key: string): key is FunnelMetricKey {
  return METRICS_BY_KEY.has(key);
}
