import { z } from 'zod';
import { aiList, aiText } from '../ai/aiSchemas';
import { READINESS_DIMENSIONS } from './ContentReadinessAnalyzer';

export const KEYWORD_IDEA_KINDS = ['secondary', 'question', 'related', 'entity'] as const;
export type KeywordIdeaKind = (typeof KEYWORD_IDEA_KINDS)[number];

export const KEYWORD_IDEA_KIND_LABELS: Record<KeywordIdeaKind, string> = {
  secondary: 'Variant',
  question: 'Question',
  related: 'Related topic',
  entity: 'Concept to cover',
};

/** What the editor sends: the area to improve, the draft, and the gaps the local checks found. */
export const contentInsightRequestSchema = z.object({
  dimension: z.enum(READINESS_DIMENSIONS),
  draftText: z.string().max(60_000),
  gaps: z.array(z.string().max(300)).max(12),
});

export type ContentInsightRequest = z.infer<typeof contentInsightRequestSchema>;

export const contentInsightSchema = z.object({
  /** One sentence: the most valuable change for this area. */
  summary: aiText(600, 5),
  suggestions: aiList(
    z.object({
      title: aiText(160, 3),
      detail: aiText(800, 5),
      /** A ready-to-use sentence or heading, when one helps. */
      example: aiText(600, 0).nullish(),
    }),
    1,
    5,
  ),
  /** Search fit only: phrases and concepts to work in. AI-suggested; no search volumes. */
  keywordIdeas: aiList(z.object({ phrase: aiText(90), kind: z.enum(KEYWORD_IDEA_KINDS), reason: aiText(300, 0) }), 0, 14).default([]),
});

export type ContentInsight = z.infer<typeof contentInsightSchema>;
