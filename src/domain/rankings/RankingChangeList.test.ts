import { describe, expect, it } from 'vitest';
import type { RankingChange } from '@/domain/datasets/rankingDatasets';
import { describeMove, isGain, RankingChangeList, visitsImpact } from './RankingChangeList';

const change = (keyword: string, from: number | null, to: number | null, monthlyVolume = 1000): RankingChange =>
  ({ keyword, from, to, monthlyVolume }) as RankingChange;

const changes = [
  change('to top three', 5, 2),
  change('to page one', 14, 8),
  change('off page one', 7, 15),
  change('new', null, 30),
  change('lost', 9, null),
  change('small drop', 2, 3, 100),
];
const list = new RankingChangeList(changes);
const keywords = (entries: RankingChange[]) => entries.map((entry) => entry.keyword);

describe('describeMove and isGain', () => {
  it('describes moves', () => {
    expect(changes.map(describeMove)).toEqual(['▲ 3', '▲ 6', '▼ 8', 'New', 'Lost', '▼ 1']);
  });

  it('treats new rankings as gains and lost rankings as losses', () => {
    expect(changes.map(isGain)).toEqual([true, true, false, true, false, false]);
  });

  it('estimates the visits each move is worth', () => {
    expect(visitsImpact(change('x', 5, 1))).toBe(230);
    expect(visitsImpact(change('x', 1, null))).toBe(-280);
  });
});

describe('RankingChangeList.filtered', () => {
  it('splits gains and losses, biggest visit impact first', () => {
    const { gains, losses } = list.filtered('all');
    expect(keywords(gains)).toEqual(['to top three', 'to page one', 'new']);
    expect(keywords(losses)).toEqual(['off page one', 'lost', 'small drop']);
  });

  it('filters by kind of move', () => {
    expect(keywords(list.filtered('reachedTopThree').gains)).toEqual(['to top three']);
    expect(keywords(list.filtered('reachedPageOne').gains)).toEqual(['to page one']);
    expect(keywords(list.filtered('fellOffPageOne').losses)).toEqual(['off page one', 'lost']);
    expect(keywords(list.filtered('newRankings').gains)).toEqual(['new']);
    expect(keywords(list.filtered('lostRankings').losses)).toEqual(['lost']);
  });
});
