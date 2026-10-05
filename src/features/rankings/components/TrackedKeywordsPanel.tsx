'use client';

import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Badge, Button, ButtonLink, Card, CardRow, DataTable, ProgressBar, Text, TextInput, useToast, type DataTableColumn } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { useTrackedKeywordMutations, useTrackedKeywordsQuery } from '@/data/hooks/useTrackedKeywordQueries';
import { routes } from '@/domain/navigation/routes';
import { keywordLimitSetting } from '@/domain/rankings/rankingSettings';
import { deviceLabel, frequencyLabel, type TrackedKeyword } from '@/domain/rankings/trackedKeyword';
import { formatNumber, formatShortDate } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import { TrackKeywordsForm } from './TrackKeywordsForm';
import styles from './TrackedKeywordsPanel.module.scss';

type TrackedKeywordsPanelProps = {
  clientId: string;
  canEdit: boolean;
  /** Keywords the rank tracker reported at its last sync… */
  syncedKeywordCount: number;
  /** …which happened at this time; keywords added later count on top of it. */
  syncedAt: string;
};

/** The keywords Seofied checks for this client, and the controls to add or remove them. */
export function TrackedKeywordsPanel({ clientId, canEdit, syncedKeywordCount, syncedAt }: TrackedKeywordsPanelProps) {
  const keywordsQuery = useTrackedKeywordsQuery(clientId);
  const { add, remove } = useTrackedKeywordMutations(clientId);
  const limit = useSetting(keywordLimitSetting, clientId).value;
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  return (
    <QueryBoundary query={keywordsQuery} loadingMessage="Loading tracked keywords…">
      {(keywords) => {
        const addedSinceSync = keywords.filter((keyword) => keyword.createdAt > syncedAt).length;
        const used = syncedKeywordCount + addedSinceSync;
        const tags = [...new Set(keywords.flatMap((keyword) => keyword.tags))].sort();
        const tagColors = new Map(tags.map((tag, index) => [tag, categoryColor(index)]));
        const query = search.trim().toLowerCase();
        const visible = query
          ? keywords.filter((keyword) => keyword.keyword.includes(query) || keyword.tags.some((tag) => tag.toLowerCase().includes(query)))
          : keywords;

        const columns: DataTableColumn<TrackedKeyword>[] = [
          { key: 'keyword', header: 'Keyword', width: 'minmax(180px, 2fr)', render: (keyword) => <span className={styles.keyword}>{keyword.keyword}</span> },
          {
            key: 'tags',
            header: 'Tags',
            width: 'minmax(120px, 1fr)',
            render: (keyword) => (
              <span className={styles.tags}>
                {keyword.tags.map((tag) => (
                  <Badge key={tag} color={tagColors.get(tag)}>
                    {tag}
                  </Badge>
                ))}
              </span>
            ),
          },
          { key: 'location', header: 'Location', width: '120px', render: (keyword) => keyword.location },
          { key: 'device', header: 'Device', width: '70px', render: (keyword) => deviceLabel(keyword.device) },
          { key: 'checks', header: 'Checks', width: '70px', render: (keyword) => frequencyLabel(keyword.frequency) },
          { key: 'added', header: 'Added', width: '70px', render: (keyword) => formatShortDate(keyword.createdAt) },
          ...(canEdit
            ? [
                {
                  key: 'remove',
                  header: '',
                  label: 'Remove',
                  width: '70px',
                  align: 'end' as const,
                  render: (keyword: TrackedKeyword) => (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove.mutate(keyword.id, { onSuccess: () => showToast(`Stopped tracking “${keyword.keyword}”.`) })}
                    >
                      Remove
                    </Button>
                  ),
                },
              ]
            : []),
        ];

        return (
          <CardRow align="start">
            {canEdit ? (
              <TrackKeywordsForm
                clientId={clientId}
                existingTags={tags}
                remainingAllowance={Math.max(0, limit - used)}
                onTrack={async (entries) => ({ added: (await add.mutateAsync(entries)).length })}
              />
            ) : null}
            <Card padding="list" stacked={false} grow={2.2} basis={560}>
              <div className={styles.usage}>
                <div className={styles.usageHeader}>
                  <Text variant="label">{`${formatNumber(used)} of ${formatNumber(limit)} keywords for this client`}</Text>
                  <ButtonLink size="sm" variant="ghost" href={routes.settings('plan')}>
                    Adjust limit →
                  </ButtonLink>
                </div>
                <ProgressBar value={(used / limit) * 100} color={used / limit > 0.9 ? 'danger' : 'ink'} thickness="thin" label="Keyword allowance used" />
                <TextInput
                  appearance="pill"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tracked keywords or tags"
                  aria-label="Search tracked keywords"
                />
              </div>
              <DataTable
                label="Tracked keywords"
                columns={columns}
                rows={visible}
                rowKey={(keyword) => keyword.id}
                minWidth={800}
                emptyMessage={query ? 'No tracked keywords match your search.' : 'No keywords tracked yet — add some on the left.'}
              />
            </Card>
          </CardRow>
        );
      }}
    </QueryBoundary>
  );
}
