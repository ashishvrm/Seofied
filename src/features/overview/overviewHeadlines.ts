import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { Goal, overviewStrengthsDataset, overviewTrafficBySectionDataset, overviewVisibilityTrendDataset } from '@/domain/datasets/overviewDatasets';

/** A sentence with one emphasised phrase: `${before}<accent>${accent}</accent>${after}`. */
export type AccentedSentence = { before: string; accent: string; after: string };

/** "up 3.1 points" / "down 0.4 points" / "holding steady". */
export function describeVisibilityChange(change: number): string {
  if (change > 0) return `up ${change} point${change === 1 ? '' : 's'}`;
  if (change < 0) return `down ${Math.abs(change)} point${change === -1 ? '' : 's'}`;
  return 'holding steady';
}

/** "Closing in on Carewell" when behind but gaining, "Ahead of Carewell" when leading. */
export function visibilityHeadline(trend: DatasetValue<typeof overviewVisibilityTrendDataset>): AccentedSentence {
  const clientNow = trend.clientValues.at(-1) ?? 0;
  const clientThen = trend.clientValues[0] ?? clientNow;
  const competitorsNow = trend.competitors.map((competitor) => ({ name: competitor.domain.split('.')[0], value: competitor.values.at(-1) ?? 0 }));
  const leader = [...competitorsNow].sort((first, second) => second.value - first.value)[0];
  const displayName = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
  if (!leader) return { before: 'Visibility ', accent: describeVisibilityChange(Number((clientNow - clientThen).toFixed(1))), after: '' };
  if (clientNow >= leader.value) return { before: 'Ahead of ', accent: displayName(leader.name), after: '' };
  return clientNow > clientThen
    ? { before: 'Closing in on ', accent: displayName(leader.name), after: '' }
    : { before: 'Behind ', accent: displayName(leader.name), after: '' };
}

const AXIS_SHORT_NAMES: Record<string, string> = { 'AI answers': 'AI' };

function axisName(axis: string): string {
  return AXIS_SHORT_NAMES[axis] ?? axis.toLowerCase();
}

function joinWithAnd(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** "Ahead on content, behind on links and AI." compared with the main competitor. */
export function strengthsHeadline(strengths: DatasetValue<typeof overviewStrengthsDataset>): AccentedSentence {
  const differences = strengths.axes.map((axis, index) => ({ axis, gap: (strengths.client[index] ?? 0) - (strengths.competitor.values[index] ?? 0) }));
  const strongest = [...differences].sort((first, second) => second.gap - first.gap)[0];
  const weakest = differences
    .filter((difference) => difference.gap < 0)
    .sort((first, second) => first.gap - second.gap)
    .slice(0, 2)
    .map((difference) => axisName(difference.axis));
  if (!strongest || strongest.gap <= 0) return { before: 'Behind on ', accent: joinWithAnd(weakest), after: ' — the biggest gaps to close.' };
  return { before: 'Ahead on ', accent: axisName(strongest.axis), after: weakest.length ? `, behind on ${joinWithAnd(weakest)}.` : ' and every other area.' };
}

/** "Therapy & mental health brings 36% of visits." */
export function trafficHeadline(traffic: DatasetValue<typeof overviewTrafficBySectionDataset>): AccentedSentence {
  const total = traffic.sections.reduce((sum, section) => sum + section.monthlyVisits, 0) || 1;
  const top = [...traffic.sections].sort((first, second) => second.monthlyVisits - first.monthlyVisits)[0];
  if (!top) return { before: 'No visits recorded yet', accent: '', after: '.' };
  return { before: `${top.name} brings `, accent: `${Math.round((top.monthlyVisits / total) * 100)}%`, after: ' of visits.' };
}

/** "3 of 4 on track." */
export function goalsHeadline(goals: readonly Goal[]): AccentedSentence {
  const onTrack = goals.filter((goal) => goal.status === 'on_track').length;
  return { before: `${onTrack} of ${goals.length} `, accent: 'on track.', after: '' };
}
