import { MENTION_SOURCES, type Mention, type MentionSource } from './mention';

export type MentionStats = {
  total: number;
  newCount: number;
  linked: number;
  unlinked: number;
  bySource: { source: MentionSource; count: number }[];
  topDomains: { domain: string; count: number }[];
};

const TOP_DOMAINS = 8;

/** Volume, linking and sources for the mentions of the last `days` days (UTC dates). */
export function mentionStats(mentions: readonly Mention[], days: number, now = new Date()): MentionStats {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = end - (days - 1) * 86_400_000;
  const firstDay = new Date(start).toISOString().slice(0, 10);
  const lastDay = new Date(end).toISOString().slice(0, 10);

  const bySource = new Map<MentionSource, number>();
  const byDomain = new Map<string, number>();
  let linked = 0;
  let unlinked = 0;
  let newCount = 0;
  let total = 0;
  for (const mention of mentions) {
    const date = (mention.publishedAt ?? mention.discoveredAt).slice(0, 10);
    if (date < firstDay || date > lastDay) continue;
    total += 1;
    bySource.set(mention.source, (bySource.get(mention.source) ?? 0) + 1);
    if (mention.domain) byDomain.set(mention.domain, (byDomain.get(mention.domain) ?? 0) + 1);
    if (mention.hasLink === true) linked += 1;
    if (mention.hasLink === false) unlinked += 1;
    if (mention.status === 'new') newCount += 1;
  }
  return {
    total,
    newCount,
    linked,
    unlinked,
    bySource: MENTION_SOURCES.map((source) => ({ source, count: bySource.get(source) ?? 0 })).filter((entry) => entry.count > 0),
    topDomains: [...byDomain.entries()]
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain))
      .slice(0, TOP_DOMAINS),
  };
}

/** Mentions per week for the last `weeks` weeks (each ending today's weekday), oldest first. */
export function weeklyMentionCounts(mentions: readonly Mention[], weeks: number, now = new Date()): { weekStart: string; count: number }[] {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) + 86_400_000;
  const counts = Array.from({ length: weeks }, () => 0);
  for (const mention of mentions) {
    const time = Date.parse(mention.publishedAt ?? mention.discoveredAt);
    const weeksAgo = Math.floor((end - time) / (7 * 86_400_000));
    if (time < end && weeksAgo < weeks) counts[weeks - 1 - weeksAgo] += 1;
  }
  return counts.map((count, index) => ({ weekStart: new Date(end - (weeks - index) * 7 * 86_400_000).toISOString().slice(0, 10), count }));
}

/** A chart ceiling that keeps four gridlines on whole numbers. */
export function wholeNumberCeiling(values: readonly number[]): number {
  return Math.max(4, Math.ceil(Math.max(0, ...values) / 4) * 4);
}
