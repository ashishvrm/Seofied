import type { PaletteColor } from '@/lib/ui/paletteColor';

export const WEB_VITAL_RATINGS = ['good', 'needs_improvement', 'poor'] as const;
export type WebVitalRating = (typeof WEB_VITAL_RATINGS)[number];

export const WEB_VITAL_RATING_LABELS: Record<WebVitalRating, { label: string; color: PaletteColor }> = {
  good: { label: 'Good', color: 'success' },
  needs_improvement: { label: 'Needs improvement', color: 'chart-4' },
  poor: { label: 'Poor', color: 'danger' },
};

export const WEB_VITALS = ['lcp', 'inp', 'cls', 'fcp', 'ttfb', 'tbt'] as const;
export type WebVital = (typeof WEB_VITALS)[number];

type WebVitalDefinition = {
  label: string;
  description: string;
  unit: 'ms' | 'score';
  /** Values at or below `good` are good; above `poor` are poor (Google's published thresholds). */
  good: number;
  poor: number;
  /** Core Web Vitals proper (the three Google ranks on). */
  isCore: boolean;
};

export const WEB_VITAL_DEFINITIONS: Record<WebVital, WebVitalDefinition> = {
  lcp: { label: 'Largest Contentful Paint', description: 'When the main content has loaded', unit: 'ms', good: 2500, poor: 4000, isCore: true },
  inp: { label: 'Interaction to Next Paint', description: 'How quickly the page responds to taps and clicks', unit: 'ms', good: 200, poor: 500, isCore: true },
  cls: { label: 'Cumulative Layout Shift', description: 'How much the layout jumps while loading', unit: 'score', good: 0.1, poor: 0.25, isCore: true },
  fcp: { label: 'First Contentful Paint', description: 'When anything first appears', unit: 'ms', good: 1800, poor: 3000, isCore: false },
  ttfb: { label: 'Time to First Byte', description: 'How long the server takes to start answering', unit: 'ms', good: 800, poor: 1800, isCore: false },
  tbt: {
    label: 'Total Blocking Time',
    description: 'Lab stand-in for responsiveness (INP needs real visitors)',
    unit: 'ms',
    good: 200,
    poor: 600,
    isCore: false,
  },
};

export function rateWebVital(vital: WebVital, value: number): WebVitalRating {
  const { good, poor } = WEB_VITAL_DEFINITIONS[vital];
  if (value <= good) return 'good';
  return value > poor ? 'poor' : 'needs_improvement';
}

/** "2.4 s", "180 ms", "0.08". */
export function formatWebVital(vital: WebVital, value: number): string {
  if (WEB_VITAL_DEFINITIONS[vital].unit === 'score') return value.toFixed(2);
  return value >= 1000 ? `${(value / 1000).toFixed(1)} s` : `${Math.round(value)} ms`;
}

/** PageSpeed's 0–100 performance score bands. */
export function performanceScoreRating(score: number): WebVitalRating {
  if (score >= 90) return 'good';
  return score < 50 ? 'poor' : 'needs_improvement';
}

export const PAGE_SPEED_STRATEGIES = ['mobile', 'desktop'] as const;
export type PageSpeedStrategy = (typeof PAGE_SPEED_STRATEGIES)[number];

/** Lighthouse lab metrics in ms (CLS unitless). INP needs real visitors, so the lab has TBT instead. */
export type LabMetrics = Partial<Record<Exclude<WebVital, 'inp'>, number>> & { speedIndex?: number };

/** Real Chrome users' p75 values (CrUX) with Google's rating, when the page has enough traffic. */
export type FieldMetrics = {
  overall?: WebVitalRating;
  metrics: Partial<Record<WebVital, { p75: number; rating: WebVitalRating }>>;
};

export type PageSpeedOpportunity = { title: string; savingsMs: number; displayValue: string };

/** One page measured on one device. */
export type PageSpeedMeasurement = {
  url: string;
  strategy: PageSpeedStrategy;
  performanceScore: number | null;
  lab: LabMetrics;
  field: FieldMetrics;
  opportunities: PageSpeedOpportunity[];
  error: string;
};
