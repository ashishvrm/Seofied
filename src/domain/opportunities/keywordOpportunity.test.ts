import { describe, expect, it } from 'vitest';
import type { KeywordOpportunity } from '../datasets/opportunityDatasets';
import { conversionRate, messageProblem, previewMessage } from '../businessProfiles/reviewRequests';
import { bestBets, difficultyLabel, estimatedMonthlyGain, isCompetitorGap, workingTitle } from './keywordOpportunity';

const opportunity = (overrides: Partial<KeywordOpportunity>): KeywordOpportunity =>
  ({ keyword: 'x', monthlyVolume: 10_000, position: 12, opportunityScore: 80, leader: { domain: 'r.com', position: 2 }, ...overrides }) as KeywordOpportunity;

describe('keyword opportunities', () => {
  it('labels difficulty', () => {
    expect([10, 49, 50, 69, 70].map(difficultyLabel)).toEqual(['Easy', 'Easy', 'Medium', 'Medium', 'Hard']);
  });

  it('estimates a conservative monthly gain, rounded to hundreds', () => {
    expect(estimatedMonthlyGain(opportunity({}))).toBe(800);
    expect(estimatedMonthlyGain(opportunity({ position: null }))).toBe(600);
    expect(estimatedMonthlyGain(opportunity({ monthlyVolume: 400 }))).toBe(0);
  });

  it('picks at most six best bets and spots competitor gaps', () => {
    expect(bestBets(Array.from({ length: 9 }, () => opportunity({})))).toHaveLength(6);
    expect(bestBets([opportunity({ opportunityScore: 69 })])).toEqual([]);
    expect(isCompetitorGap(opportunity({}))).toBe(true);
    expect(isCompetitorGap(opportunity({ position: 1 }))).toBe(false);
    expect(isCompetitorGap(opportunity({ position: null }))).toBe(true);
  });

  it('capitalises a working title', () => {
    expect(workingTitle('online therapy')).toBe('Online therapy');
    expect(workingTitle('')).toBe('');
  });
});

describe('review requests', () => {
  it('needs the review link, and short texts for SMS', () => {
    expect(messageProblem('Thanks!', 'email')).toMatch(/\{review link\}/);
    expect(messageProblem('Thanks! {review link}', 'email')).toBeNull();
    expect(messageProblem(`${'x'.repeat(400)} {review link}`, 'sms')).toMatch(/under/);
  });

  it('previews the message for one recipient', () => {
    expect(previewMessage('Hi {first name}, {review link} — {first name}')).toBe('Hi Sam, [review link] — Sam');
  });

  it('computes the conversion rate', () => {
    expect(conversionRate({ sent: 200, reviewsGained: 30 })).toBe(15);
    expect(conversionRate({ sent: 0, reviewsGained: 0 })).toBe(0);
  });
});
