import { z } from 'zod';
import { aiText } from '../ai/aiSchemas';
import { userSetting } from '../settings/SettingDefinition';
import { FUNNEL_STAGE_KEYS, isFunnelMetricKey } from './funnelMetrics';

export const FUNNEL_KINDS = ['metrics', 'search_intent'] as const;
export type FunnelKind = (typeof FUNNEL_KINDS)[number];

export const FUNNEL_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export type FunnelOrientation = (typeof FUNNEL_ORIENTATIONS)[number];

/** How each person likes funnels drawn: stacked cards beside a funnel, or columns with drop-off. */
export const funnelOrientationSetting = userSetting('funnels.orientation', z.enum(FUNNEL_ORIENTATIONS), 'vertical');

export const MAX_FUNNEL_STAGES = 6;
export const MAX_METRICS_PER_STAGE = 6;

export const funnelStageSchema = z.object({
  name: aiText(40, 1, 'Name every stage.'),
  description: aiText(200, 0).default(''),
  metricKeys: z.array(z.string().refine(isFunnelMetricKey, 'Unknown metric.')).min(1, 'Pick at least one metric for every stage.').max(MAX_METRICS_PER_STAGE),
});

export type FunnelStage = z.infer<typeof funnelStageSchema>;

export const funnelStagesSchema = z.array(funnelStageSchema).min(2, 'A funnel needs at least two stages.').max(MAX_FUNNEL_STAGES);

/** One search query placed in a funnel stage by the AI, with its clicks and impressions. */
export const intentQuerySchema = z.object({
  query: z.string(),
  stage: z.enum(FUNNEL_STAGE_KEYS),
  clicks: z.number(),
  impressions: z.number(),
  reason: z.string().default(''),
});

/** Search queries sorted into awareness, consideration and conversion, with what's missing. */
export const searchIntentAnalysisSchema = z.object({
  analyzedAt: z.string(),
  /** What the query data covered ("Last 4 months"). */
  period: z.string(),
  queries: z.array(intentQuerySchema),
  insight: z.string(),
  gaps: z.array(z.object({ stage: z.enum(FUNNEL_STAGE_KEYS), idea: z.string() })),
});

export type SearchIntentAnalysis = z.infer<typeof searchIntentAnalysisSchema>;

export type Funnel = {
  id: string;
  name: string;
  description: string;
  kind: FunnelKind;
  /** Metric funnels: the stages in order. Empty for search-intent funnels. */
  stages: FunnelStage[];
  searchIntent: SearchIntentAnalysis | null;
  createdBySuggestion: boolean;
  updatedAt: string;
};

export type NewFunnel = Omit<Funnel, 'id' | 'updatedAt'>;

/** Starting points for the builder. */
export const FUNNEL_TEMPLATES: readonly { key: string; name: string; description: string; stages: FunnelStage[] }[] = [
  {
    key: 'search_to_lead',
    name: 'Search to lead (TOFU → MOFU → BOFU)',
    description: 'From being seen in Google to taking action, across the website and the profiles.',
    stages: [
      { name: 'Awareness', description: 'Seen in search and on Maps', metricKeys: ['searchConsole.impressions', 'businessProfile.views'] },
      { name: 'Consideration', description: 'Clicked through to learn more', metricKeys: ['searchConsole.clicks', 'businessProfile.websiteClicks'] },
      {
        name: 'Conversion',
        description: 'Took action',
        metricKeys: ['ga4.conversions', 'businessProfile.calls', 'businessProfile.directions', 'businessProfile.bookings'],
      },
    ],
  },
  {
    key: 'website',
    name: 'Organic website funnel',
    description: 'Google results to website visits to conversions.',
    stages: [
      { name: 'Seen in Google', description: '', metricKeys: ['searchConsole.impressions'] },
      { name: 'Clicked', description: '', metricKeys: ['searchConsole.clicks'] },
      { name: 'Visited', description: '', metricKeys: ['ga4.sessions'] },
      { name: 'Converted', description: '', metricKeys: ['ga4.conversions'] },
    ],
  },
  {
    key: 'local',
    name: 'Local customer journey',
    description: 'Profile views to calls, directions and bookings, and the reviews that follow.',
    stages: [
      { name: 'Found on Maps & Search', description: '', metricKeys: ['businessProfile.views'] },
      {
        name: 'Contacted or visited',
        description: '',
        metricKeys: ['businessProfile.calls', 'businessProfile.directions', 'businessProfile.bookings', 'businessProfile.websiteClicks'],
      },
      { name: 'Left a review', description: '', metricKeys: ['reviews.new'] },
    ],
  },
];
