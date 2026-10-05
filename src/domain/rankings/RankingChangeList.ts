import type { RankingChange } from '@/domain/datasets/rankingDatasets';
import { estimatedVisitsChange, isOnPageOne } from './searchClicks';

export const CHANGE_FILTERS = ['all', 'reachedTopThree', 'reachedPageOne', 'fellOffPageOne', 'newRankings', 'lostRankings'] as const;
export type ChangeFilter = (typeof CHANGE_FILTERS)[number];

export const CHANGE_FILTER_LABELS: Record<ChangeFilter, string> = {
  all: 'All',
  reachedTopThree: 'Reached top 3',
  reachedPageOne: 'Reached page one',
  fellOffPageOne: 'Fell off page one',
  newRankings: 'New rankings',
  lostRankings: 'Lost rankings',
};

const TOP_THREE = 3;

const MATCHES: Record<ChangeFilter, (change: RankingChange) => boolean> = {
  all: () => true,
  reachedTopThree: ({ from, to }) => to !== null && to <= TOP_THREE && (from === null || from > TOP_THREE),
  reachedPageOne: ({ from, to }) => isOnPageOne(to) && !isOnPageOne(from),
  fellOffPageOne: ({ from, to }) => isOnPageOne(from) && !isOnPageOne(to),
  newRankings: ({ from }) => from === null,
  lostRankings: ({ to }) => to === null,
};

/** A keyword that moved up (or started ranking). */
export function isGain({ from, to }: RankingChange): boolean {
  return from === null || (to !== null && to < from);
}

/** "▲ 6", "▼ 12", "New" or "Lost". */
export function describeMove({ from, to }: RankingChange): string {
  if (from === null) return 'New';
  if (to === null) return 'Lost';
  return `${to < from ? '▲' : '▼'} ${Math.abs(from - to)}`;
}

export function visitsImpact(change: RankingChange): number {
  return estimatedVisitsChange(change.monthlyVolume, change.from, change.to);
}

/** The period's biggest ranking moves, split into gains and losses and filterable by kind. */
export class RankingChangeList {
  constructor(private readonly changes: readonly RankingChange[]) {}

  filtered(filter: ChangeFilter): { gains: RankingChange[]; losses: RankingChange[] } {
    const matching = this.changes.filter(MATCHES[filter]);
    const byImpact = (first: RankingChange, second: RankingChange) => Math.abs(visitsImpact(second)) - Math.abs(visitsImpact(first));
    return { gains: matching.filter(isGain).sort(byImpact), losses: matching.filter((change) => !isGain(change)).sort(byImpact) };
  }
}
