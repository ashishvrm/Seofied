import type { Coordinate } from './localGridTracking';

export type RankBand = 'top-three' | 'first-page' | 'second-page' | 'not-ranking';

export const RANK_BAND_LABELS: Record<RankBand, string> = {
  'top-three': 'Top 3',
  'first-page': '4–10',
  'second-page': '11–20',
  'not-ranking': 'Not in top 20',
};

const MILES_PER_DEGREE_LATITUDE = 69;

export function rankBand(rank: number | null): RankBand {
  if (rank === null || rank > 20) return 'not-ranking';
  if (rank <= 3) return 'top-three';
  if (rank <= 10) return 'first-page';
  return 'second-page';
}

export type RankGridPoint = Coordinate & {
  rank: number | null;
  band: RankBand;
  /** Distance from the centre, e.g. "1.0 mi E · 2.0 mi N". */
  offsetLabel: string;
};

/**
 * A square grid of map rankings around a centre point. Ranks are stored row by row, north to
 * south and west to east, one per point.
 */
export class RankGrid {
  constructor(
    readonly center: Coordinate,
    readonly size: number,
    readonly spacingMiles: number,
    private readonly ranks: readonly (number | null)[],
  ) {
    if (ranks.length !== size * size) throw new Error(`A ${size} × ${size} grid needs ${size * size} ranks, got ${ranks.length}.`);
  }

  points(): RankGridPoint[] {
    const middle = (this.size - 1) / 2;
    const latitudeStep = this.spacingMiles / MILES_PER_DEGREE_LATITUDE;
    const longitudeStep = this.spacingMiles / (MILES_PER_DEGREE_LATITUDE * Math.cos((this.center.latitude * Math.PI) / 180));
    return this.ranks.map((rank, index) => {
      const row = Math.floor(index / this.size);
      const column = index % this.size;
      return {
        latitude: this.center.latitude + (middle - row) * latitudeStep,
        longitude: this.center.longitude + (column - middle) * longitudeStep,
        rank,
        band: rankBand(rank),
        offsetLabel: this.offsetLabel(column - middle, middle - row),
      };
    });
  }

  /** Share of points where the client shows in the top 3, as a whole percentage. */
  topThreeShare(): number {
    return Math.round((this.ranks.filter((rank) => rankBand(rank) === 'top-three').length / this.ranks.length) * 100);
  }

  averageRank(): number | null {
    const ranked = this.ranks.filter((rank): rank is number => rank !== null);
    return ranked.length ? ranked.reduce((sum, rank) => sum + rank, 0) / ranked.length : null;
  }

  private offsetLabel(stepsEast: number, stepsNorth: number): string {
    if (stepsEast === 0 && stepsNorth === 0) return 'Centre';
    const parts: string[] = [];
    if (stepsEast !== 0) parts.push(`${(Math.abs(stepsEast) * this.spacingMiles).toFixed(1)} mi ${stepsEast > 0 ? 'E' : 'W'}`);
    if (stepsNorth !== 0) parts.push(`${(Math.abs(stepsNorth) * this.spacingMiles).toFixed(1)} mi ${stepsNorth > 0 ? 'N' : 'S'}`);
    return parts.join(' · ');
  }
}
