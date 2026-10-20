import type { SearchConsoleDevice, SearchConsoleKeywordHistory } from '../datasets/rankingDatasets';
import type { TrackingDevice } from './trackedKeyword';

const RECENT_DAYS = 7;
const TOTAL_DAYS = 28;
const WEEKS_SHOWN = 12;

/** What Search Console says about one tracked keyword. */
export type SearchConsolePosition = {
  /** Impression-weighted average position over the last 7 days with data (null: not shown). */
  position: number | null;
  /** Places gained against the 7 days before (positive is better; null when either week is empty). */
  change: number | null;
  clicks28d: number;
  impressions28d: number;
  /** Weekly average positions, oldest first (null for weeks without impressions). */
  weekly: (number | null)[];
};

/** Which Search Console devices a tracked keyword's device setting covers. */
const DEVICES_FOR: Record<TrackingDevice, readonly SearchConsoleDevice[]> = {
  desktop: ['desktop'],
  mobile: ['mobile', 'tablet'],
  both: ['desktop', 'mobile', 'tablet'],
};

/** Summarizes a keyword's Search Console history for the devices it's tracked on. */
export function searchConsolePosition(history: SearchConsoleKeywordHistory, keyword: string, device: TrackingDevice): SearchConsolePosition | null {
  const wanted = keyword.trim().toLowerCase();
  const series = history.keywords.filter((entry) => entry.keyword.toLowerCase() === wanted && DEVICES_FOR[device].includes(entry.device));
  if (!series.length) return null;
  const days = history.dates.length;
  const daily = Array.from({ length: days }, (_, index) => {
    let weightedPosition = 0;
    let impressions = 0;
    let clicks = 0;
    for (const entry of series) {
      const position = entry.positions[index];
      const dayImpressions = entry.impressions[index] ?? 0;
      clicks += entry.clicks[index] ?? 0;
      if (position !== null && position !== undefined && dayImpressions > 0) {
        weightedPosition += position * dayImpressions;
        impressions += dayImpressions;
      }
    }
    return { weightedPosition, impressions, clicks };
  });

  const average = (from: number, to: number) => {
    const slice = daily.slice(Math.max(0, from), Math.max(0, to));
    const impressions = slice.reduce((sum, day) => sum + day.impressions, 0);
    return impressions ? round1(slice.reduce((sum, day) => sum + day.weightedPosition, 0) / impressions) : null;
  };
  const position = average(days - RECENT_DAYS, days);
  const previous = average(days - 2 * RECENT_DAYS, days - RECENT_DAYS);
  const recent = daily.slice(-TOTAL_DAYS);
  return {
    position,
    change: position !== null && previous !== null ? round1(previous - position) : null,
    clicks28d: recent.reduce((sum, day) => sum + day.clicks, 0),
    impressions28d: recent.reduce((sum, day) => sum + day.impressions, 0),
    weekly: Array.from({ length: WEEKS_SHOWN }, (_, week) => average(days - (WEEKS_SHOWN - week) * 7, days - (WEEKS_SHOWN - week - 1) * 7)),
  };
}

/**
 * True when the tracked (single-location) position and Google's average disagree enough to look
 * into: personalization, location or a different ranking page.
 */
export function positionsDisagree(tracked: number | null, searchConsole: number | null): boolean {
  return tracked !== null && searchConsole !== null && Math.abs(tracked - searchConsole) >= 5;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
