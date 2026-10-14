import { describe, expect, it } from 'vitest';
import { RankGrid, rankBand } from './RankGrid';

describe('rankBand', () => {
  it('maps ranks to bands', () => {
    expect([1, 3, 4, 10, 11, 20, 21, null].map(rankBand)).toEqual([
      'top-three',
      'top-three',
      'first-page',
      'first-page',
      'second-page',
      'second-page',
      'not-ranking',
      'not-ranking',
    ]);
  });
});

describe('RankGrid', () => {
  const center = { latitude: 40, longitude: -73 };
  const grid = new RankGrid(center, 3, 1, [1, 2, 3, 4, null, 12, 25, 2, 1]);

  it('rejects a rank list that does not fill the grid', () => {
    expect(() => new RankGrid(center, 3, 1, [1, 2])).toThrow('needs 9 ranks');
  });

  it('lays points north to south, west to east around the centre', () => {
    const points = grid.points();
    expect(points[4]).toMatchObject({ latitude: 40, longitude: -73, offsetLabel: 'Centre', rank: null, band: 'not-ranking' });
    expect(points[0].latitude).toBeGreaterThan(40);
    expect(points[0].longitude).toBeLessThan(-73);
    expect(points[8].latitude).toBeLessThan(40);
    expect(points[8].longitude).toBeGreaterThan(-73);
    expect(points[0].offsetLabel).toBe('1.0 mi W · 1.0 mi N');
    expect(points[5].offsetLabel).toBe('1.0 mi E');
  });

  it('spaces points by the mile spacing, widening longitude away from the equator', () => {
    const [northWest, north] = grid.points();
    expect((northWest.latitude - 40) * 69).toBeCloseTo(1, 5);
    const longitudeMiles = (north.longitude - northWest.longitude) * 69 * Math.cos((40 * Math.PI) / 180);
    expect(longitudeMiles).toBeCloseTo(1, 5);
  });

  it('summarises the top-3 share and the average of ranked points', () => {
    expect(grid.topThreeShare()).toBe(56);
    expect(grid.averageRank()).toBeCloseTo(50 / 8);
    expect(new RankGrid(center, 1, 1, [null]).averageRank()).toBeNull();
  });
});
