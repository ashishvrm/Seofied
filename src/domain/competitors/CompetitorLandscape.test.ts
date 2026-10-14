import { describe, expect, it } from 'vitest';
import type { Competitor, SearchFootprint } from '@/domain/datasets/competitorDatasets';
import { CompetitorLandscape } from './CompetitorLandscape';
import type { WatchedCompetitor } from './watchedCompetitor';

const footprint = (overrides: Partial<Competitor>): Competitor =>
  ({
    domain: 'client.com',
    visibility: 20,
    visibilityChange: 1,
    pageOneKeywords: 100,
    aiAnswerShare: 10,
    linkingSites: 300,
    monthlyVisits: 5000,
    indexedPages: 400,
    ...overrides,
  }) as Competitor;

const watched = (domain: string): WatchedCompetitor => ({ domain }) as WatchedCompetitor;

const landscape = new CompetitorLandscape(
  footprint({}) as SearchFootprint,
  [footprint({ domain: 'a.com', visibility: 30, visibilityChange: 3 }), footprint({ domain: 'b.com', visibility: 10, visibilityChange: -2 })],
  [watched('a.com'), watched('b.com'), watched('pending.com')],
);

describe('CompetitorLandscape', () => {
  it('lists every watched competitor, with metrics only once collected', () => {
    expect(landscape.cards().map((card) => [card.watched.domain, card.metrics?.domain ?? null])).toEqual([
      ['a.com', 'a.com'],
      ['b.com', 'b.com'],
      ['pending.com', null],
    ]);
  });

  it('finds the leader and the faster growers', () => {
    expect(landscape.leader?.domain).toBe('a.com');
    expect(landscape.fasterGrowers().map((competitor) => competitor.domain)).toEqual(['a.com']);
  });

  it('ignores tracked competitors the client no longer watches', () => {
    const unwatched = new CompetitorLandscape(footprint({}) as SearchFootprint, [footprint({ domain: 'gone.com', visibility: 99 })], []);
    expect(unwatched.leader).toBeUndefined();
  });

  it('compares head to head on six metrics', () => {
    const rows = landscape.headToHead(footprint({ domain: 'a.com', visibility: 30 }));
    expect(rows).toHaveLength(6);
    expect(rows[0]).toEqual({ label: 'Visibility', client: 20, competitor: 30, format: 'percent' });
  });
});
