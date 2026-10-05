import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

const namedSeriesSchema = z.object({ name: z.string(), values: z.array(z.number()) });

export const ANSWER_SENTIMENTS = ['positive', 'neutral', 'mixed', 'negative'] as const;
export type AnswerSentiment = (typeof ANSWER_SENTIMENTS)[number];

const trackedAnswerSchema = z.object({
  question: z.string(),
  /** How many of the tracked assistants mention the client. */
  mentionedBy: z.number().int().nonnegative(),
  placement: z.string(),
  sentiment: z.enum(ANSWER_SENTIMENTS),
  mostRecommended: z.string(),
  assistant: z.string(),
  /** The answer, split around the client's mention so it can be highlighted. */
  answerBefore: z.string(),
  mention: z.string(),
  answerAfter: z.string(),
});

export type TrackedAnswer = z.infer<typeof trackedAnswerSchema>;

/** How often AI assistants mention the client, by assistant, over time and for tracked questions. */
export const aiVisibilityDataset = clientDataset(
  'aiAnswers.visibility',
  z.object({
    questionsTracked: z.number().int().nonnegative(),
    cadence: z.string(),
    shareOfVoice: z.number(),
    change90d: z.number(),
    narrative: z.string(),
    shareByBrand: z.array(z.object({ domain: z.string(), share: z.number(), isClient: z.boolean() })),
    assistants: z.array(z.object({ name: z.string(), share: z.number(), change: z.number() })),
    assistantComparison: z.object({ headline: z.string(), note: z.string(), series: z.array(namedSeriesSchema) }),
    months: z.array(z.string()),
    shareTrend: z.object({ headline: z.string(), series: z.array(namedSeriesSchema) }),
    sentiment: z.object({ mentions: z.number().int().nonnegative(), positive: z.number(), neutral: z.number(), negative: z.number() }),
    answers: z.array(trackedAnswerSchema),
    gaps: z.array(z.object({ topic: z.string(), detail: z.string(), action: z.string(), targetKeyword: z.string() })),
  }),
  'AI-answer tracking',
);

export const CRAWLER_ACCESS = ['allowed', 'partial', 'blocked'] as const;
export type CrawlerAccess = (typeof CRAWLER_ACCESS)[number];

const readinessPageSchema = z.object({
  path: z.string(),
  score: z.number().min(0).max(100),
  hasDirectAnswer: z.boolean(),
  markup: z.string(),
  sources: z.number().int().nonnegative(),
  updated: z.string(),
  bestFix: z.string(),
});

export type ReadinessPage = z.infer<typeof readinessPageSchema>;

/** Answer-engine optimization: how easily assistants can find, trust and quote the client's pages. */
export const aiReadinessDataset = clientDataset(
  'aiAnswers.readiness',
  z.object({
    score: z.number().min(0).max(100),
    leaderDomain: z.string(),
    leaderScore: z.number().min(0).max(100),
    headline: z.string(),
    explanation: z.string(),
    drivers: z.object({ axes: z.array(z.string()), series: z.array(namedSeriesSchema) }),
    crawlers: z.array(z.object({ name: z.string(), purpose: z.string(), access: z.enum(CRAWLER_ACCESS) })),
    hasLlmsTxt: z.boolean(),
    markupCoverage: z.object({ headline: z.string(), segments: z.array(z.object({ label: z.string(), pages: z.number().int().nonnegative() })) }),
    weeks: z.array(z.string()),
    weeklyScores: z.array(z.number()),
    leaderWeeklyScores: z.array(z.number()),
    pages: z.array(readinessPageSchema),
  }),
  'the AI-readiness crawler',
);

const citedSourceSchema = z.object({
  domain: z.string(),
  kind: z.string(),
  citations: z.number().int().nonnegative(),
  clientPresent: z.boolean(),
  action: z.string(),
});

export type CitedSource = z.infer<typeof citedSourceSchema>;

/** The domains assistants cite when answering the client's questions. */
export const aiSourcesDataset = clientDataset(
  'aiAnswers.sources',
  z.object({
    headline: z.string(),
    insight: z.string(),
    items: z.array(citedSourceSchema),
    byKind: z.array(z.object({ kind: z.string(), citations: z.number().int().nonnegative() })),
  }),
  'AI-answer tracking',
);
