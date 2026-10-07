import type { PaidKeyword } from '../datasets/adDatasets';

export type PaidKeywordAdviceKind = 'defend-brand' | 'test-pausing' | 'worth-bidding';

export type PaidKeywordAdvice = { kind: PaidKeywordAdviceKind; summary: string };

/** Free rankings this strong usually keep most of the clicks without an ad on top. */
const STRONG_ORGANIC_POSITION = 3;
/** Beyond page two, ads are the only realistic way to show up for a keyword soon. */
const WEAK_ORGANIC_POSITION = 20;

/**
 * What to do about ads on one keyword, judged from the client's free ranking and who else bids.
 * Returns null when the current setup is reasonable.
 */
export function adviseOnPaidKeyword(keyword: PaidKeyword): PaidKeywordAdvice | null {
  if (keyword.isBrand && keyword.competitorAdvertisers.length > 0) return { kind: 'defend-brand', summary: 'Competitors bid on your brand' };
  if (keyword.clientAdvertises && keyword.organicPosition !== null && keyword.organicPosition <= STRONG_ORGANIC_POSITION) {
    return { kind: 'test-pausing', summary: `Organic #${keyword.organicPosition} — test pausing` };
  }
  if (keyword.organicPosition === null || keyword.organicPosition > WEAK_ORGANIC_POSITION) {
    return { kind: 'worth-bidding', summary: 'Worth bidding — organic is weak' };
  }
  return null;
}

/** The share of clicks that cost nothing, as a whole percentage. */
export function freeClickShare(clicks: { organic: number; paid: number }): number {
  const total = clicks.organic + clicks.paid;
  return total === 0 ? 0 : Math.round((clicks.organic / total) * 100);
}
