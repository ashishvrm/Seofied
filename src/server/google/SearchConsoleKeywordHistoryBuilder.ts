import 'server-only';
import { SEARCH_CONSOLE_DEVICES, type SearchConsoleDevice, type SearchConsoleKeywordHistory } from '@/domain/datasets/rankingDatasets';
import type { SearchConsoleClient } from './GoogleApiClients';

const DAYS = 90;
/** Search Console's final data lags by about two days. */
const LAG_DAYS = 2;
const ROW_LIMIT = 25_000;
const MAX_PAGES_PER_BATCH = 8;
/** Search Console caps a regex filter at 4,096 characters. */
const MAX_REGEX_LENGTH = 4_000;
const MAX_KEYWORDS = 2_000;

/**
 * Daily position, clicks and impressions per device for the client's tracked keywords: the
 * keywords go to Search Console as exact-match regex filters (in batches under its length limit),
 * so only their rows come back however large the site is.
 */
export async function buildSearchConsoleKeywordHistory(
  client: SearchConsoleClient,
  siteUrl: string,
  trackedKeywords: readonly string[],
  today: Date,
): Promise<SearchConsoleKeywordHistory> {
  const keywords = [...new Set(trackedKeywords.map((keyword) => keyword.trim().toLowerCase()).filter(Boolean))].slice(0, MAX_KEYWORDS);
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - LAG_DAYS * 86_400_000;
  const dates = Array.from({ length: DAYS }, (_, index) => isoDate(end - (DAYS - 1 - index) * 86_400_000));
  const dateIndex = new Map(dates.map((date, index) => [date, index]));
  const series = new Map<string, SearchConsoleKeywordHistory['keywords'][number]>();

  for (const expression of keywordRegexBatches(keywords)) {
    for (let page = 0; page < MAX_PAGES_PER_BATCH; page += 1) {
      const rows = await client.query(siteUrl, {
        startDate: dates[0],
        endDate: dates[DAYS - 1],
        dimensions: ['query', 'date', 'device'],
        rowLimit: ROW_LIMIT,
        startRow: page * ROW_LIMIT,
        dimensionFilterGroups: [{ filters: [{ dimension: 'query', operator: 'includingRegex', expression }] }],
      });
      for (const row of rows) {
        const [query, date, rawDevice] = row.keys;
        const index = dateIndex.get(date);
        const device = rawDevice?.toLowerCase() as SearchConsoleDevice;
        if (index === undefined || !SEARCH_CONSOLE_DEVICES.includes(device)) continue;
        const key = `${query}\u0000${device}`;
        let entry = series.get(key);
        if (!entry) {
          entry = { keyword: query, device, positions: dates.map(() => null), clicks: dates.map(() => 0), impressions: dates.map(() => 0) };
          series.set(key, entry);
        }
        entry.positions[index] = Math.round(row.position * 10) / 10;
        entry.clicks[index] = row.clicks;
        entry.impressions[index] = row.impressions;
      }
      if (rows.length < ROW_LIMIT) break;
    }
  }
  return { dates, keywords: [...series.values()].sort((a, b) => a.keyword.localeCompare(b.keyword) || a.device.localeCompare(b.device)) };
}

/** `^(?:therapy leeds|counselling near me)$` — exact matches (Search Console's queries are lower-case) — split to stay under the length limit. */
export function keywordRegexBatches(keywords: readonly string[]): string[] {
  const batches: string[] = [];
  let current: string[] = [];
  const build = (terms: readonly string[]) => `^(?:${terms.join('|')})$`;
  for (const keyword of keywords) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (build([escaped]).length > MAX_REGEX_LENGTH) continue;
    if (current.length && build([...current, escaped]).length > MAX_REGEX_LENGTH) {
      batches.push(build(current));
      current = [];
    }
    current.push(escaped);
  }
  if (current.length) batches.push(build(current));
  return batches;
}

function isoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}
