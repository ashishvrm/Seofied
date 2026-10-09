import { z } from 'zod';
import { funnelStagesSchema } from './funnel';
import { FUNNEL_STAGE_KEYS, isFunnelMetricKey } from './funnelMetrics';

const MAX_QUERIES = 80;

/** What the AI sees to suggest funnels: the metrics this client has, with the period's numbers. */
export const funnelSuggestionRequestSchema = z.object({
  periodLabel: z.string().max(60),
  metrics: z
    .array(z.object({ key: z.string().refine(isFunnelMetricKey), current: z.number(), previous: z.number().nullable() }))
    .min(2)
    .max(20),
  /** Optional: what the team wants to understand ("why calls dropped"). */
  goal: z.string().trim().max(300).default(''),
});

export type FunnelSuggestionRequest = z.infer<typeof funnelSuggestionRequestSchema>;

export const funnelSuggestionSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().max(300),
  /** Why this funnel matters for this client, and what to watch. */
  rationale: z.string().trim().max(500),
  stages: funnelStagesSchema,
});

export type FunnelSuggestion = z.infer<typeof funnelSuggestionSchema>;

export const funnelSuggestionsSchema = z.object({ suggestions: z.array(funnelSuggestionSchema).min(1).max(3) });

/** Top search queries to place in the funnel. */
export const searchIntentRequestSchema = z.object({
  period: z.string().max(60),
  queries: z
    .array(z.object({ query: z.string().trim().min(1).max(200), clicks: z.number().nonnegative(), impressions: z.number().nonnegative() }))
    .min(3)
    .max(MAX_QUERIES),
});

export type SearchIntentRequest = z.infer<typeof searchIntentRequestSchema>;

/** The AI's answer: a stage for each query, plus an insight and content gaps per stage. */
export const searchIntentClassificationSchema = z.object({
  assignments: z.array(z.object({ query: z.string(), stage: z.enum(FUNNEL_STAGE_KEYS), reason: z.string().max(200).default('') })),
  insight: z.string().trim().min(5).max(600),
  gaps: z.array(z.object({ stage: z.enum(FUNNEL_STAGE_KEYS), idea: z.string().trim().min(5).max(300) })).max(6),
});

/** "14.2K" → 14200, "1,320" → 1320, "4.1M" → 4100000 (synced breakdown tables store display strings). */
export function parseDisplayNumber(text: string): number {
  const match = text.replace(/,/g, '').match(/(-?\d+(?:\.\d+)?)\s*([KkMm]?)/);
  if (!match) return 0;
  const multiplier = match[2].toLowerCase() === 'm' ? 1_000_000 : match[2].toLowerCase() === 'k' ? 1_000 : 1;
  return Math.round(Number(match[1]) * multiplier);
}
