'use client';

import { useState } from 'react';
import { Badge, Card, DataTable, FilterChips, type DataTableColumn } from '@/components/ui';
import { SOCIAL_NETWORK_INFO } from '@/domain/social/socialNetworks';
import { calendarDate, SOCIAL_POST_STATUS_INFO, type SocialAccount, type SocialPost, type SocialPostStatus } from '@/domain/social/socialPost';
import { formatDateTime } from '@/lib/format/formatters';
import styles from './SocialPostList.module.scss';

const FILTERS = [
  { value: 'upcoming', label: 'Upcoming', statuses: ['scheduled', 'approved', 'in_review', 'changes_requested', 'draft'] },
  { value: 'published', label: 'Published', statuses: ['published', 'partially_published', 'publishing'] },
  { value: 'problems', label: 'Needs attention', statuses: ['failed', 'partially_published', 'changes_requested'] },
  { value: 'all', label: 'All', statuses: [] },
] as const satisfies readonly { value: string; label: string; statuses: readonly SocialPostStatus[] }[];
type Filter = (typeof FILTERS)[number]['value'];

/** Every post, filtered by where it stands; select one to open it. */
export function SocialPostList({
  posts,
  accounts,
  onOpenPost,
}: {
  posts: readonly SocialPost[];
  accounts: readonly SocialAccount[];
  onOpenPost: (post: SocialPost) => void;
}) {
  const [filter, setFilter] = useState<Filter>('upcoming');
  const matches = (post: SocialPost, value: Filter) => {
    const statuses: readonly SocialPostStatus[] = FILTERS.find((entry) => entry.value === value)?.statuses ?? [];
    return statuses.length === 0 || statuses.includes(post.status);
  };
  const rows = posts.filter((post) => matches(post, filter)).sort((a, b) => calendarDate(b).getTime() - calendarDate(a).getTime());
  const columns: DataTableColumn<SocialPost>[] = [
    {
      key: 'post',
      header: 'Post',
      width: 'minmax(240px, 3fr)',
      render: (post) => (
        <span className={styles.postCell}>
          <span className={styles.postTitle}>{post.title || post.targets[0]?.body || 'Untitled post'}</span>
          {post.title && post.targets[0]?.body ? <span className={styles.postBody}>{post.targets[0].body}</span> : null}
        </span>
      ),
    },
    {
      key: 'accounts',
      header: 'Accounts',
      width: 'minmax(160px, 1.4fr)',
      render: (post) => (
        <span className={styles.networks}>
          {post.targets.map((target) => {
            const account = accounts.find((candidate) => candidate.id === target.accountId);
            return account ? (
              <Badge key={target.id} color={target.status === 'failed' ? 'danger' : SOCIAL_NETWORK_INFO[account.network].color}>
                {SOCIAL_NETWORK_INFO[account.network].label}
              </Badge>
            ) : null;
          })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '150px',
      render: (post) => <Badge color={SOCIAL_POST_STATUS_INFO[post.status].color}>{SOCIAL_POST_STATUS_INFO[post.status].label}</Badge>,
    },
    { key: 'when', header: 'When', width: '170px', align: 'end', render: (post) => formatDateTime(calendarDate(post).toISOString()) },
  ];
  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <FilterChips
          label="Show posts"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((entry) => ({ value: entry.value, label: entry.label, count: posts.filter((post) => matches(post, entry.value)).length }))}
        />
      </div>
      <DataTable
        label="Social posts"
        columns={columns}
        rows={rows}
        rowKey={(post) => post.id}
        onSelectRow={onOpenPost}
        minWidth={760}
        emptyMessage="No posts here yet."
      />
    </Card>
  );
}
