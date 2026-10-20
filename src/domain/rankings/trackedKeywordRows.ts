import type { RankedKeyword, SearchConsoleKeywordHistory } from '../datasets/rankingDatasets';
import type { KeywordOpportunity } from '../datasets/opportunityDatasets';
import { estimatedVisits } from './searchClicks';
import { searchConsolePosition, type SearchConsolePosition } from './searchConsolePositions';
import type { SerpFeatureEntry } from './serpFeatures';
import type { TrackedKeyword } from './trackedKeyword';

/** Where a difficulty score came from: the rank data provider, or Seofied's AI keyword research. */
export type DifficultySource = 'rank data' | 'AI estimate';

/** A tracked keyword with what the rank data says about it; numbers are null until a check has run. */
export type TrackedKeywordRow = {
  tracked: TrackedKeyword;
  position: number | null;
  /** Where it ranked at the start of the 13-week history. */
  pastPosition: number | null;
  difficulty: number | null;
  difficultySource: DifficultySource | null;
  monthlyVolume: number | null;
  /** Visits a month at the current position (volume × click-through rate). */
  estimatedTraffic: number | null;
  serpFeatures: SerpFeatureEntry[];
  rankingUrl: string | null;
  /** Google's own average position from Search Console (null until it's linked and synced, or when not shown). */
  google: SearchConsolePosition | null;
};

/**
 * Joins tracked keywords to the latest rank check, filling difficulty and volume from keyword
 * research where the check has none, and adding Search Console's average position when synced.
 */
export function trackedKeywordRows(
  tracked: readonly TrackedKeyword[],
  ranked: readonly RankedKeyword[],
  research: readonly KeywordOpportunity[],
  searchConsole: SearchConsoleKeywordHistory | null = null,
): TrackedKeywordRow[] {
  const rankedByKeyword = new Map(ranked.map((entry) => [entry.keyword.toLowerCase(), entry]));
  const researchByKeyword = new Map(research.map((entry) => [entry.keyword.toLowerCase(), entry]));
  return tracked.map((keyword) => {
    const rank = rankedByKeyword.get(keyword.keyword.toLowerCase());
    const researched = researchByKeyword.get(keyword.keyword.toLowerCase());
    const position = rank?.position ?? researched?.position ?? null;
    const monthlyVolume = rank?.monthlyVolume ?? researched?.monthlyVolume ?? null;
    const difficulty = rank?.difficulty ?? researched?.difficulty ?? null;
    return {
      tracked: keyword,
      position,
      pastPosition: rank ? pastPosition(rank) : null,
      difficulty,
      difficultySource: rank?.difficulty != null ? 'rank data' : researched ? 'AI estimate' : null,
      monthlyVolume,
      estimatedTraffic: monthlyVolume === null || position === null ? null : estimatedVisits(monthlyVolume, position),
      serpFeatures: rank?.serpFeatures ?? [],
      rankingUrl: rank?.rankingUrl ?? null,
      google: searchConsole ? searchConsolePosition(searchConsole, keyword.keyword, keyword.device) : null,
    };
  });
}

/** The first week of the history, or the position before the 90-day change when there's no history. */
function pastPosition(rank: RankedKeyword): number {
  return Math.round(rank.weeklyPositions[0] ?? rank.position + rank.change);
}
