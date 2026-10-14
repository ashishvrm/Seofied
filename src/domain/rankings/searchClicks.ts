/** Share of searchers who click the result at each position on page one (industry averages). */
const CLICK_THROUGH_BY_POSITION = [0, 0.28, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.017];
const PAGE_TWO_CLICK_THROUGH = 0.01;
const DEEPER_CLICK_THROUGH = 0.002;
const PAGE_SIZE = 10;

/** Expected share of clicks at a position. Averages (Search Console's 2.4) round to the nearest slot; 0 or below means not ranking. */
export function clickThroughRate(position: number | null): number {
  if (position === null || !Number.isFinite(position)) return 0;
  const slot = Math.round(position);
  if (slot < 1) return 0;
  if (slot <= PAGE_SIZE) return CLICK_THROUGH_BY_POSITION[slot];
  return slot <= PAGE_SIZE * 2 ? PAGE_TWO_CLICK_THROUGH : DEEPER_CLICK_THROUGH;
}

/** Estimated monthly visits gained (or lost) by moving between two positions. */
export function estimatedVisitsChange(monthlyVolume: number, from: number | null, to: number | null): number {
  return Math.round(monthlyVolume * (clickThroughRate(to) - clickThroughRate(from)));
}

/** Estimated monthly visits from ranking at a position for a keyword with this search volume. */
export function estimatedVisits(monthlyVolume: number, position: number | null): number {
  return Math.round(monthlyVolume * clickThroughRate(position));
}

export function isOnPageOne(position: number | null): boolean {
  return position !== null && position <= PAGE_SIZE;
}

/** Position bands from best to worst share one palette on every chart: top 3, 4–10, 11–20, beyond. */
export const POSITION_BAND_COLORS = ['chart-1', 'chart-2', 'chart-4', 'border-strong'] as const;

export function positionBandColor(bandIndex: number): (typeof POSITION_BAND_COLORS)[number] {
  return POSITION_BAND_COLORS[Math.min(bandIndex, POSITION_BAND_COLORS.length - 1)];
}
