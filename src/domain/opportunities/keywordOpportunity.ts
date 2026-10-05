import type { CoverageState, KeywordOpportunity, SearchIntent } from '@/domain/datasets/opportunityDatasets';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export const INTENT_INFO: Record<SearchIntent, { label: string; color: PaletteColor }> = {
  book: { label: 'Ready to book', color: 'chart-3' },
  compare: { label: 'Ready to compare', color: 'chart-2' },
  research: { label: 'Researching', color: 'chart-4' },
};

/** The three stages of intent used as content-map columns. */
export const INTENT_STAGES = ['Learning', 'Comparing', 'Ready to act'] as const;

export const COVERAGE_INFO: Record<CoverageState, { label: string; color: PaletteColor; advice: string; action: string }> = {
  own: { label: 'You own it', color: 'success', advice: 'Covered well. Keep it fresh and add FAQs to defend AI-answer citations.', action: 'Add FAQs' },
  weak: {
    label: 'Weak page',
    color: 'chart-4',
    advice: 'You have a page, but it sits on page two or three. Expand it and add links from your strongest pages.',
    action: 'Improve the page',
  },
  gap: { label: 'Gap · no page', color: 'chart-5', advice: 'Nothing on your site targets this. Plan a new page to cover it.', action: 'Plan a new page' },
  cannibal: {
    label: 'Pages compete',
    color: 'danger',
    advice: 'Two of your pages compete for the same searches, so Google splits signals between them. Merge them, or give each a distinct intent.',
    action: 'Merge the two pages',
  },
};

const BEST_BET_SCORE = 70;
const BEST_BET_COUNT = 6;

export function difficultyLabel(difficulty: number): 'Easy' | 'Medium' | 'Hard' {
  if (difficulty >= 70) return 'Hard';
  return difficulty >= 50 ? 'Medium' : 'Easy';
}

/** Extra monthly visits from reaching the target position (a conservative share of searches). */
export function estimatedMonthlyGain(opportunity: KeywordOpportunity): number {
  const share = opportunity.position === null ? 0.06 : 0.08;
  return Math.round((opportunity.monthlyVolume * share) / 100) * 100;
}

export function isBestBet(opportunity: KeywordOpportunity): boolean {
  return opportunity.opportunityScore >= BEST_BET_SCORE;
}

/** A competitor ranks above the client, or the client doesn't rank at all. */
export function isCompetitorGap(opportunity: KeywordOpportunity): boolean {
  return opportunity.position === null || opportunity.leader.position < opportunity.position;
}

export function bestBets(opportunities: readonly KeywordOpportunity[]): KeywordOpportunity[] {
  return opportunities.filter(isBestBet).slice(0, BEST_BET_COUNT);
}

/** "online therapy for anxiety" → "Online therapy for anxiety" (a working title for a new piece). */
export function workingTitle(keyword: string): string {
  return keyword.charAt(0).toUpperCase() + keyword.slice(1);
}
