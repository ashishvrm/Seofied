import { describe, expect, it } from 'vitest';
import type { KeywordOpportunity } from '@/domain/datasets/opportunityDatasets';
import { matchesQuery, opportunityQuerySchema } from './OpportunityQuery';

const opportunity = (overrides: Partial<KeywordOpportunity>): KeywordOpportunity =>
  ({
    keyword: 'book therapist',
    intent: 'book',
    topic: 'Therapy',
    monthlyVolume: 900,
    difficulty: 40,
    position: 14,
    leader: { domain: 'rival.com', position: 2 },
    ...overrides,
  }) as KeywordOpportunity;

describe('matchesQuery', () => {
  it('matches everything with an empty query', () => {
    expect(matchesQuery(opportunity({}), {})).toBe(true);
  });

  it('filters by intent, difficulty, volume and topic (any case)', () => {
    expect(matchesQuery(opportunity({}), { intents: ['research'] })).toBe(false);
    expect(matchesQuery(opportunity({}), { maxDifficulty: 40, minMonthlyVolume: 900, topics: ['therapy'] })).toBe(true);
    expect(matchesQuery(opportunity({}), { maxDifficulty: 39 })).toBe(false);
    expect(matchesQuery(opportunity({}), { minMonthlyVolume: 901 })).toBe(false);
    expect(matchesQuery(opportunity({}), { topics: ['Billing'] })).toBe(false);
  });

  it('filters by where the client and competitors rank', () => {
    expect(matchesQuery(opportunity({}), { competitorWithinTop: 3 })).toBe(true);
    expect(matchesQuery(opportunity({ leader: { domain: 'x', position: 5 } }), { competitorWithinTop: 3 })).toBe(false);
    expect(matchesQuery(opportunity({}), { onPageTwo: true, notOnPageOne: true })).toBe(true);
    expect(matchesQuery(opportunity({ position: 21 }), { onPageTwo: true })).toBe(false);
    expect(matchesQuery(opportunity({ position: 4 }), { notOnPageOne: true })).toBe(false);
    expect(matchesQuery(opportunity({ position: null }), { notRanking: true, notOnPageOne: true })).toBe(true);
    expect(matchesQuery(opportunity({ position: null }), { onPageTwo: true })).toBe(false);
  });
});

describe('opportunityQuerySchema', () => {
  it('rejects out-of-range values the AI might send', () => {
    expect(opportunityQuerySchema.safeParse({ maxDifficulty: 140 }).success).toBe(false);
    expect(opportunityQuerySchema.safeParse({ competitorWithinTop: 0 }).success).toBe(false);
    expect(opportunityQuerySchema.safeParse({ intents: ['book'], notRanking: true }).success).toBe(true);
  });
});
