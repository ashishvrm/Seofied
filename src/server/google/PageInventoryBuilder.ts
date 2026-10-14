import 'server-only';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { pageInventoryDataset, PageSummary } from '@/domain/datasets/pageDatasets';
import type { GoogleAnalyticsClient } from './GoogleApiClients';

type PageInventory = DatasetValue<typeof pageInventoryDataset>;

const TOP_PAGES = 25;
const WEEKS = 13;
const DAY_MS = 86_400_000;
const DECLINING_CHANGE = -20;
const DECAY_SHARE = 0.9;
const WEEK_LABEL = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/**
 * The Pages screen's inventory from GA4 landing pages: the top pages by sessions over the last 91
 * days, their change against the 91 days before, and weekly visits this year and last year.
 * Keywords come from Search Console separately (query × page), so they're left at zero here.
 */
export async function buildPageInventory(client: GoogleAnalyticsClient, propertyId: string, today: Date): Promise<PageInventory> {
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - DAY_MS);
  const start = new Date(end.getTime() - (WEEKS * 7 - 1) * DAY_MS);
  const previousEnd = new Date(start.getTime() - DAY_MS);
  const previousStart = new Date(previousEnd.getTime() - (WEEKS * 7 - 1) * DAY_MS);
  const current = { startDate: isoDate(start), endDate: isoDate(end) };

  const totals = await client.report(propertyId, {
    dateRanges: [current, { startDate: isoDate(previousStart), endDate: isoDate(previousEnd) }],
    dimensions: ['landingPage'],
    metrics: ['sessions'],
    limit: 10_000,
  });
  const now = new Map<string, number>();
  const before = new Map<string, number>();
  for (const row of totals) (row.dimensions.at(-1) === 'date_range_1' ? before : now).set(row.dimensions[0], row.metrics[0]);
  const top = [...now.entries()]
    .filter(([path]) => path && path !== '(not set)')
    .sort((first, second) => second[1] - first[1])
    .slice(0, TOP_PAGES);
  const paths = top.map(([path]) => path);

  const weekly = async (from: Date) =>
    paths.length
      ? client.report(propertyId, {
          dateRanges: [{ startDate: isoDate(from), endDate: isoDate(new Date(from.getTime() + (WEEKS * 7 - 1) * DAY_MS)) }],
          dimensions: ['landingPage', 'date'],
          metrics: ['sessions'],
          limit: 10_000,
          onlyValues: { dimension: 'landingPage', values: paths },
        })
      : [];
  const [thisYear, lastYear] = await Promise.all([weekly(start), weekly(new Date(start.getTime() - 364 * DAY_MS))]);
  const bucket = (rows: Awaited<ReturnType<typeof weekly>>, from: Date) => {
    const series = new Map(paths.map((path) => [path, new Array<number>(WEEKS).fill(0)]));
    for (const row of rows) {
      const day = row.dimensions[1];
      const date = Date.UTC(Number(day.slice(0, 4)), Number(day.slice(4, 6)) - 1, Number(day.slice(6, 8)));
      const week = Math.floor((date - from.getTime()) / (7 * DAY_MS));
      const values = series.get(row.dimensions[0]);
      if (values && week >= 0 && week < WEEKS) values[week] += row.metrics[0];
    }
    return series;
  };
  const weeklyNow = bucket(thisYear, start);
  const weeklyLastYear = bucket(lastYear, new Date(start.getTime() - 364 * DAY_MS));

  const items: PageSummary[] = top.map(([path, sessions]) => {
    const previous = before.get(path) ?? 0;
    const change90d = previous ? Math.round(((sessions - previous) / previous) * 100) : 0;
    const weeklyVisits = weeklyNow.get(path) ?? [];
    return {
      path,
      section: sectionOf(path),
      monthlyVisits: Math.round((sessions / (WEEKS * 7)) * 30),
      change90d,
      rankingKeywords: 0,
      topKeyword: '',
      aiCitations: 0,
      status: statusOf(change90d, weeklyVisits),
      weeklyVisits,
      lastYearWeeklyVisits: weeklyLastYear.get(path) ?? [],
    };
  });

  return {
    totalPages: now.size,
    siteCount: 1,
    weeks: Array.from({ length: WEEKS }, (_, index) => WEEK_LABEL.format(new Date(start.getTime() + index * 7 * DAY_MS))),
    items,
  };
}

/** "/therapy/anxiety" → "Therapy"; "/" → "Home". */
function sectionOf(path: string): string {
  const first = path.split('?')[0].split('/').filter(Boolean)[0];
  if (!first) return 'Home';
  return first.replace(/[-_]+/g, ' ').replace(/^\w/, (letter) => letter.toUpperCase());
}

/** Declining: down sharply on the previous period. Decaying: the last half of the weeks below the first half. */
function statusOf(change90d: number, weekly: readonly number[]): PageSummary['status'] {
  if (change90d <= DECLINING_CHANGE) return 'declining';
  const half = Math.floor(weekly.length / 2);
  const early = weekly.slice(0, half).reduce((total, value) => total + value, 0);
  const late = weekly.slice(-half).reduce((total, value) => total + value, 0);
  return early > 0 && late < early * DECAY_SHARE && change90d < 0 ? 'decaying' : 'healthy';
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
