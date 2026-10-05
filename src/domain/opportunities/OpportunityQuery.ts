import { z } from 'zod';
import { searchIntentSchema, type KeywordOpportunity } from '@/domain/datasets/opportunityDatasets';
import { isOnPageOne } from '@/domain/rankings/searchClicks';

/**
 * Structured filters behind a plain-language search ("terms people use when ready to book,
 * where competitors beat us"). The AI fills this in; the app applies it.
 */
export const opportunityQuerySchema = z.object({
  intents: z.array(searchIntentSchema).optional(),
  /** A competitor ranks at or above this position. */
  competitorWithinTop: z.number().int().min(1).max(100).optional(),
  notOnPageOne: z.boolean().optional(),
  onPageTwo: z.boolean().optional(),
  notRanking: z.boolean().optional(),
  maxDifficulty: z.number().min(0).max(100).optional(),
  minMonthlyVolume: z.number().int().nonnegative().optional(),
  topics: z.array(z.string()).optional(),
});

export type OpportunityQuery = z.infer<typeof opportunityQuerySchema>;

/** Applies an OpportunityQuery to keyword opportunities. */
export function matchesQuery(opportunity: KeywordOpportunity, query: OpportunityQuery): boolean {
  const { position } = opportunity;
  if (query.intents?.length && !query.intents.includes(opportunity.intent)) return false;
  if (query.competitorWithinTop && opportunity.leader.position > query.competitorWithinTop) return false;
  if (query.notOnPageOne && isOnPageOne(position)) return false;
  if (query.onPageTwo && (position === null || position <= 10 || position > 20)) return false;
  if (query.notRanking && position !== null) return false;
  if (query.maxDifficulty !== undefined && opportunity.difficulty > query.maxDifficulty) return false;
  if (query.minMonthlyVolume !== undefined && opportunity.monthlyVolume < query.minMonthlyVolume) return false;
  if (query.topics?.length && !query.topics.some((topic) => topic.toLowerCase() === opportunity.topic.toLowerCase())) return false;
  return true;
}
