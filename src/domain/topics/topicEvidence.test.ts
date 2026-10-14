import { describe, expect, it } from 'vitest';
import { matchesTopic, topicEvidence } from './topicEvidence';

describe('matchesTopic', () => {
  it('matches word variants by stem', () => {
    expect(matchesTopic('online therapist', 'online therapy near me')).toBe(true);
    expect(matchesTopic('anxiety therapy', 'therapy for anxiety')).toBe(true);
  });

  it('never matches a short word against the start of a longer one', () => {
    expect(matchesTopic('online therapy', 'on the go')).toBe(false);
    expect(matchesTopic('care', 'career advice')).toBe(false);
  });

  it('needs most of the topic’s words', () => {
    expect(matchesTopic('online anxiety therapy', 'anxiety')).toBe(false);
    expect(matchesTopic('online anxiety therapy', 'online anxiety help')).toBe(true);
  });

  it('ignores topics with no meaningful words', () => {
    expect(matchesTopic('the and', 'the and')).toBe(false);
  });
});

describe('topicEvidence', () => {
  it('collects matching queries by clicks, rankings by position and content', () => {
    const evidence = topicEvidence('anxiety therapy', {
      queryRows: [
        { label: 'therapy for anxiety', values: ['120', '3.4K'] },
        { label: 'anxiety therapist online', values: ['1.2K', '20K'] },
        { label: 'billing help', values: ['900', '1K'] },
      ],
      rankings: [
        { keyword: 'anxiety therapy', position: 8, monthlyVolume: 900, rankingUrl: '/a' },
        { keyword: 'anxiety therapist', position: 3, monthlyVolume: 400, rankingUrl: '/b' },
      ],
      content: [
        { title: 'Therapy for anxiety', targetKeyword: 'anxiety therapy', stage: 'drafting', slug: 'x' },
        { title: 'Pricing', targetKeyword: 'cost', stage: 'idea', slug: 'y' },
      ],
    });
    expect(evidence.queries).toEqual([
      { query: 'anxiety therapist online', clicks: 1200, impressions: 20_000 },
      { query: 'therapy for anxiety', clicks: 120, impressions: 3400 },
    ]);
    expect(evidence.rankings.map((ranking) => ranking.position)).toEqual([3, 8]);
    expect(evidence.content).toHaveLength(1);
  });
});
