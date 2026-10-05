import type { Backlink, BacklinkStatus } from '@/domain/datasets/linkDatasets';

export const BACKLINK_FILTERS = ['all', 'follow', 'nofollow', 'new', 'lost', 'toxic'] as const;
export type BacklinkFilter = (typeof BACKLINK_FILTERS)[number];

export const BACKLINK_FILTER_LABELS: Record<BacklinkFilter, string> = {
  all: 'All',
  follow: 'Follow',
  nofollow: 'Nofollow',
  new: 'New',
  lost: 'Lost',
  toxic: 'Toxic',
};

/** Stable identity for a backlink (one linking page → one target). */
export function backlinkKey(link: Backlink): string {
  return `${link.domain}${link.sourcePath}→${link.targetPath}`;
}

function matchesFilter(link: Backlink, filter: BacklinkFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'follow':
      return link.isFollow;
    case 'nofollow':
      return !link.isFollow;
    default:
      return link.status === (filter satisfies BacklinkStatus);
  }
}

/** Backlinks matching a chip filter and a free-text search over domain, anchor and target page. */
export function filterBacklinks(links: readonly Backlink[], filter: BacklinkFilter, search: string): Backlink[] {
  const needle = search.trim().toLowerCase();
  return links.filter((link) => matchesFilter(link, filter) && (!needle || `${link.domain} ${link.anchor} ${link.targetPath}`.toLowerCase().includes(needle)));
}

/** How many links fall under each filter chip. */
export function countByFilter(links: readonly Backlink[]): Record<BacklinkFilter, number> {
  return Object.fromEntries(BACKLINK_FILTERS.map((filter) => [filter, links.filter((link) => matchesFilter(link, filter)).length])) as Record<
    BacklinkFilter,
    number
  >;
}
