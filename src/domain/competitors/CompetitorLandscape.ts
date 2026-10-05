import type { Competitor, SearchFootprint } from '@/domain/datasets/competitorDatasets';
import type { WatchedCompetitor } from './watchedCompetitor';

export type CompetitorCard = { watched: WatchedCompetitor; metrics: Competitor | null };

export type HeadToHeadMetric = { label: string; client: number; competitor: number; format: 'percent' | 'count' };

/** The client's position among the competitors it watches. */
export class CompetitorLandscape {
  constructor(
    readonly client: SearchFootprint,
    private readonly competitors: readonly Competitor[],
    private readonly watched: readonly WatchedCompetitor[],
  ) {}

  /** Every watched competitor, with metrics once the tracker has collected them. */
  cards(): CompetitorCard[] {
    return this.watched.map((watched) => ({ watched, metrics: this.competitors.find((competitor) => competitor.domain === watched.domain) ?? null }));
  }

  /** The watched competitor with the highest visibility. */
  get leader(): Competitor | undefined {
    return this.trackedCompetitors().sort((first, second) => second.visibility - first.visibility)[0];
  }

  /** Competitors growing faster than the client. */
  fasterGrowers(): Competitor[] {
    return this.trackedCompetitors().filter((competitor) => competitor.visibilityChange > this.client.visibilityChange);
  }

  headToHead(competitor: Competitor): HeadToHeadMetric[] {
    const { client } = this;
    return [
      { label: 'Visibility', client: client.visibility, competitor: competitor.visibility, format: 'percent' },
      { label: 'Page-one keywords', client: client.pageOneKeywords, competitor: competitor.pageOneKeywords, format: 'count' },
      { label: 'In AI answers', client: client.aiAnswerShare, competitor: competitor.aiAnswerShare, format: 'percent' },
      { label: 'Sites linking', client: client.linkingSites, competitor: competitor.linkingSites, format: 'count' },
      { label: 'Visits / month', client: client.monthlyVisits, competitor: competitor.monthlyVisits, format: 'count' },
      { label: 'Indexed pages', client: client.indexedPages, competitor: competitor.indexedPages, format: 'count' },
    ];
  }

  private trackedCompetitors(): Competitor[] {
    return this.cards().flatMap((card) => (card.metrics ? [card.metrics] : []));
  }
}
