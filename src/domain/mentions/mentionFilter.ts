import type { Mention, MentionSource, MentionStatus } from './mention';

export type MentionFilter = {
  queryId: string | 'all';
  status: MentionStatus | 'all';
  source: MentionSource | 'all';
  link: 'all' | 'unlinked' | 'linked';
};

export const DEFAULT_MENTION_FILTER: MentionFilter = { queryId: 'all', status: 'new', source: 'all', link: 'all' };

export function filterMentions(mentions: readonly Mention[], filter: MentionFilter): Mention[] {
  return mentions.filter(
    (mention) =>
      (filter.queryId === 'all' || mention.queryId === filter.queryId) &&
      (filter.status === 'all' || mention.status === filter.status) &&
      (filter.source === 'all' || mention.source === filter.source) &&
      (filter.link === 'all' || (filter.link === 'unlinked' ? mention.hasLink === false : mention.hasLink === true)),
  );
}

/** How many mentions each status has, within the other filters (for the status chips). */
export function statusCounts(mentions: readonly Mention[], filter: MentionFilter): Record<MentionStatus | 'all', number> {
  const scoped = filterMentions(mentions, { ...filter, status: 'all' });
  return {
    all: scoped.length,
    new: scoped.filter((mention) => mention.status === 'new').length,
    handled: scoped.filter((mention) => mention.status === 'handled').length,
    ignored: scoped.filter((mention) => mention.status === 'ignored').length,
  };
}
