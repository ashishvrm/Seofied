import { describe, expect, it } from 'vitest';
import { describePlatforms, describeTrigger, safeReplyAction } from './replyRules';

describe('safeReplyAction', () => {
  it('never posts automatically when the rule covers low ratings', () => {
    expect(safeReplyAction({ starRatings: [1, 2], action: 'post_automatically' })).toBe('alert_and_draft');
    expect(safeReplyAction({ starRatings: [2, 5], action: 'post_automatically' })).toBe('alert_and_draft');
  });

  it('treats a rule with no ratings as covering every rating', () => {
    expect(safeReplyAction({ starRatings: [], action: 'post_automatically' })).toBe('alert_and_draft');
  });

  it('keeps automatic posting for good ratings and leaves other actions alone', () => {
    expect(safeReplyAction({ starRatings: [4, 5], action: 'post_automatically' })).toBe('post_automatically');
    expect(safeReplyAction({ starRatings: [1], action: 'draft_for_approval' })).toBe('draft_for_approval');
  });
});

describe('descriptions', () => {
  it('describes triggers', () => {
    expect(describeTrigger({ starRatings: [], keywords: [] })).toBe('Any rating');
    expect(describeTrigger({ starRatings: [1, 2, 3, 4, 5], keywords: [] })).toBe('Any rating');
    expect(describeTrigger({ starRatings: [4, 5], keywords: ['wait', 'parking'] })).toBe('4★, 5★ · mentions “wait”, “parking”');
  });

  it('describes platforms', () => {
    expect(describePlatforms([])).toBe('All platforms');
    expect(describePlatforms(['Google', 'Yelp'])).toBe('Google, Yelp');
  });
});
