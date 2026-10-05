import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

export const SEARCH_INTENTS = ['book', 'compare', 'research'] as const;
export type SearchIntent = (typeof SEARCH_INTENTS)[number];
export const searchIntentSchema = z.enum(SEARCH_INTENTS);

const keywordOpportunitySchema = z.object({
  keyword: z.string(),
  intent: searchIntentSchema,
  topic: z.string(),
  monthlyVolume: z.number().int().nonnegative(),
  /** 0–100: how hard it is to reach page one. */
  difficulty: z.number().min(0).max(100),
  costPerClick: z.number().nonnegative(),
  /** The client's current position, or null when it doesn't rank. */
  position: z.number().int().positive().nullable(),
  leader: z.object({ domain: z.string(), position: z.number().int().positive() }),
  /** 0–100: Seofied's blend of reward and effort. */
  opportunityScore: z.number().min(0).max(100),
  /** A realistic position to aim for. */
  targetPosition: z.number().int().positive(),
  why: z.string(),
  /** Searches per month over the last 12 months, oldest first. */
  monthlyTrend: z.array(z.number()),
  /** Who ranks in positions 1–10 today (the client's domain included when it ranks). */
  topResults: z.array(z.string()),
});

export type KeywordOpportunity = z.infer<typeof keywordOpportunitySchema>;

/** Keywords worth pursuing: demand, difficulty, where the client and the leader rank, and why. */
export const opportunityKeywordsDataset = clientDataset(
  'opportunities.keywords',
  z.object({
    market: z.string(),
    competitorCount: z.number().int().nonnegative(),
    trendMonths: z.array(z.string()),
    intentInsight: z.string(),
    items: z.array(keywordOpportunitySchema),
  }),
  'keyword research',
);

const topicSchema = z.object({
  name: z.string(),
  keywordCount: z.number().int().nonnegative(),
  monthlyVolume: z.number().int().nonnegative(),
  /** Share of the topic's searches the client has a page for, in percent. */
  coverage: z.number().min(0).max(100),
  topKeywords: z.array(z.string()),
});

export type OpportunityTopic = z.infer<typeof topicSchema>;

/** Topics the client could own, with how much of each it covers today. */
export const opportunityTopicsDataset = clientDataset('opportunities.topics', z.object({ items: z.array(topicSchema) }), 'keyword research');

export const COVERAGE_STATES = ['own', 'weak', 'gap', 'cannibal'] as const;
export type CoverageState = (typeof COVERAGE_STATES)[number];

const contentMapCellSchema = z.object({
  state: z.enum(COVERAGE_STATES),
  keywordCount: z.number().int().nonnegative(),
  monthlyVolume: z.number().int().nonnegative(),
  keywords: z.array(
    z.object({
      keyword: z.string(),
      monthlyVolume: z.number().int().nonnegative(),
      position: z.number().int().positive().nullable(),
      page: z.string().nullable(),
    }),
  ),
});

export type ContentMapCell = z.infer<typeof contentMapCellSchema>;

const contentMapRowSchema = z.object({
  name: z.string(),
  /** One cell per stage of intent: learning, comparing, ready to act. */
  cells: z.array(contentMapCellSchema).length(3),
});

export type ContentMapRow = z.infer<typeof contentMapRowSchema>;

/** Which page owns which search intent per topic (and cluster within it), and where there is none. */
export const contentMapDataset = clientDataset(
  'opportunities.contentMap',
  z.object({ topics: z.array(contentMapRowSchema.extend({ clusters: z.array(contentMapRowSchema) })) }),
  'keyword research and your page inventory',
);
