import { z } from 'zod';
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
  summary: z.string().trim().min(5).max(600),
  suggestions: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(160),
        detail: z.string().trim().min(5).max(800),
        /** A ready-to-use sentence or heading, when one helps. */
        example: z.string().trim().max(600).nullish(),
      }),
    )
    .min(1)
    .max(5),
  /** Search fit only: phrases and concepts to work in. AI-suggested; no search volumes. */
  keywordIdeas: z
    .array(z.object({ phrase: z.string().trim().min(2).max(90), kind: z.enum(KEYWORD_IDEA_KINDS), reason: z.string().trim().min(3).max(300) }))
    .max(14)
    .default([]),
});

export type ContentInsight = z.infer<typeof contentInsightSchema>;
