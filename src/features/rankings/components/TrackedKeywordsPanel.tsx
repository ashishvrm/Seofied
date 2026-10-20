'use client';

import { useState } from 'react';
import { Sparkline } from '@/components/charts';
import { DataProvenance } from '@/components/data/DataProvenance/DataProvenance';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { SerpFeatureIcons } from '@/components/data/SerpFeatureIcons/SerpFeatureIcons';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  DataTable,
  DeltaBadge,
  FilterChips,
  Modal,
  ProgressBar,
  Select,
  StatusDot,
  Text,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { useTrackedKeywordMutations, useTrackedKeywordsQuery } from '@/data/hooks/useTrackedKeywordQueries';
import { opportunityKeywordsDataset } from '@/domain/datasets/opportunityDatasets';
import { snapshotState, type ProvenanceItem } from '@/domain/datasets/provenance';
import { rankingKeywordsDataset, searchConsoleKeywordHistoryDataset } from '@/domain/datasets/rankingDatasets';
import { routes } from '@/domain/navigation/routes';
import { difficultyLabel } from '@/domain/opportunities/keywordOpportunity';
import { keywordLimitSetting } from '@/domain/rankings/rankingSettings';
import { positionsDisagree, type SearchConsolePosition } from '@/domain/rankings/searchConsolePositions';
import { deviceLabel, frequencyLabel } from '@/domain/rankings/trackedKeyword';
import { trackedKeywordRows, type TrackedKeywordRow } from '@/domain/rankings/trackedKeywordRows';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import { useUrlParam } from '@/lib/hooks/useUrlParam';
import { classNames } from '@/lib/ui/classNames';
import { categoryColor, type PaletteColor } from '@/lib/ui/paletteColor';
import { KeywordTagEditor } from './KeywordTagEditor';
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

const ALL_TAGS = '__all';

const SORTS = [
  { value: 'traffic', label: 'Sort: estimated traffic' },
  { value: 'position', label: 'Sort: best position' },
  { value: 'google', label: 'Sort: Google average position' },
  { value: 'volume', label: 'Sort: search volume' },
  { value: 'difficulty', label: 'Sort: easiest first' },
  { value: 'keyword', label: 'Sort: keyword A–Z' },
  { value: 'added', label: 'Sort: recently added' },
] as const;
type Sort = (typeof SORTS)[number]['value'];

/** Missing numbers sort last whichever way the column runs. */
const byNumber = (pick: (row: TrackedKeywordRow) => number | null, direction: 1 | -1) => (first: TrackedKeywordRow, second: TrackedKeywordRow) => {
  const a = pick(first);
  const b = pick(second);
  if (a === null) return b === null ? 0 : 1;
  if (b === null) return -1;
  return (a - b) * direction;
};

const SORTERS: Record<Sort, (first: TrackedKeywordRow, second: TrackedKeywordRow) => number> = {
  traffic: byNumber((row) => row.estimatedTraffic, -1),
  position: byNumber((row) => row.position, 1),
  google: byNumber((row) => row.google?.position ?? null, 1),
  volume: byNumber((row) => row.monthlyVolume, -1),
  difficulty: byNumber((row) => row.difficulty, 1),
  keyword: (first, second) => first.tracked.keyword.localeCompare(second.tracked.keyword),
  added: (first, second) => second.tracked.createdAt.localeCompare(first.tracked.createdAt),
};

const DIFFICULTY_COLORS: Record<ReturnType<typeof difficultyLabel>, PaletteColor> = { Easy: 'success', Medium: 'chart-4', Hard: 'danger' };

/** The keywords Seofied checks for this client: where each ranks, how hard and valuable it is, its tags, and the controls to add or remove them. */
export function TrackedKeywordsPanel({ clientId, canEdit, syncedKeywordCount, syncedAt }: TrackedKeywordsPanelProps) {
  const keywordsQuery = useTrackedKeywordsQuery(clientId);
  const rankSnapshot = useDatasetQuery(rankingKeywordsDataset, clientId).data;
  const researchSnapshot = useDatasetQuery(opportunityKeywordsDataset, clientId).data;
  const searchConsoleSnapshot = useDatasetQuery(searchConsoleKeywordHistoryDataset, clientId).data;
  const { add, remove, updateTags } = useTrackedKeywordMutations(clientId);
  const limit = useSetting(keywordLimitSetting, clientId).value;
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState(ALL_TAGS);
  const [sort, setSort] = useState<Sort>('traffic');
  // ?add=keywords opens the dialog, so "+ Track keywords" elsewhere on the screen lands here ready to type.
  const [addParam, setAddParam] = useUrlParam('add');
  const isAdding = canEdit && addParam === 'keywords';

  const rankState = snapshotState(rankSnapshot);
  const provenance: ProvenanceItem[] = [
    {
      label: 'Positions & SERP features',
      source: rankState === 'live' ? 'Rank tracking' : 'Needs a rank data provider',
      state: rankState,
      refreshedAt: rankSnapshot?.refreshedAt,
    },
    {
      label: 'Google average position',
      source: searchConsoleSnapshot ? 'Google Search Console' : 'Link Search Console',
      state: snapshotState(searchConsoleSnapshot),
      refreshedAt: searchConsoleSnapshot?.refreshedAt,
    },
    { label: 'Difficulty & search volume', source: 'AI keyword research', state: snapshotState(researchSnapshot), refreshedAt: researchSnapshot?.refreshedAt },
  ];

  return (
    <QueryBoundary query={keywordsQuery} loadingMessage="Loading tracked keywords…">
      {(keywords) => {
        const addedSinceSync = keywords.filter((keyword) => keyword.createdAt > syncedAt).length;
        const used = syncedKeywordCount + addedSinceSync;
        const tags = [...new Set(keywords.flatMap((keyword) => keyword.tags))].sort();
        const tagColors = new Map(tags.map((tag, index) => [tag, categoryColor(index)]));
        const query = search.trim().toLowerCase();
        const rows = trackedKeywordRows(keywords, rankSnapshot?.value.items ?? [], researchSnapshot?.value.items ?? [], searchConsoleSnapshot?.value ?? null)
          .filter((row) => tagFilter === ALL_TAGS || row.tracked.tags.includes(tagFilter))
          .filter((row) => !query || row.tracked.keyword.includes(query) || row.tracked.tags.some((tag) => tag.toLowerCase().includes(query)))
          .sort(SORTERS[sort]);
        const tagOptions = [
          { value: ALL_TAGS, label: 'All tags', count: keywords.length },
          ...tags.map((tag) => ({ value: tag, label: tag, count: keywords.filter((keyword) => keyword.tags.includes(tag)).length })),
        ];

        const columns: DataTableColumn<TrackedKeywordRow>[] = [
          {
            key: 'keyword',
            header: 'Keyword',
            width: 'minmax(220px, 2.4fr)',
            render: (row) => (
              <span className={styles.keywordCell}>
                <span className={styles.keyword}>{row.tracked.keyword}</span>
                <span className={styles.meta}>
                  {row.tracked.location} · {deviceLabel(row.tracked.device)} · {frequencyLabel(row.tracked.frequency)}
                </span>
                <span className={styles.tags}>
                  {row.tracked.tags.map((tag) => (
                    <Badge key={tag} color={tagColors.get(tag)} className={styles.tagChip}>
                      {tag}
                    </Badge>
                  ))}
                  {canEdit ? (
                    <KeywordTagEditor
                      keyword={row.tracked.keyword}
                      tags={row.tracked.tags}
                      knownTags={tags}
                      onChange={(next) =>
                        updateTags.mutate({ keywordId: row.tracked.id, tags: next }, { onError: () => showToast('We couldn’t save the tags. Try again.') })
                      }
                    />
                  ) : null}
                </span>
              </span>
            ),
          },
          {
            key: 'difficulty',
            header: 'Difficulty',
            width: '96px',
            render: (row) =>
              row.difficulty === null ? (
                <span className={styles.missing}>—</span>
              ) : (
                <span className={styles.difficulty} title={`${difficultyLabel(row.difficulty)} · ${row.difficultySource ?? ''}`}>
                  <StatusDot color={DIFFICULTY_COLORS[difficultyLabel(row.difficulty)]} size="sm" />
                  {Math.round(row.difficulty)}
                  <span className={styles.difficultyLabel}>{difficultyLabel(row.difficulty)}</span>
                </span>
              ),
          },
          {
            key: 'past',
            header: 'Past',
            label: 'Position 13 weeks ago',
            width: '60px',
            align: 'end',
            render: (row) =>
              row.pastPosition === null ? <span className={styles.missing}>—</span> : <span className={styles.number}>#{row.pastPosition}</span>,
          },
          {
            key: 'position',
            header: 'Current',
            width: '96px',
            align: 'end',
            render: (row) =>
              row.position === null ? (
                <span className={styles.missing} title="Not checked yet — needs a rank data provider">
                  —
                </span>
              ) : (
                <span className={styles.position}>
                  <span className={styles.positionValue}>#{row.position}</span>
                  {row.pastPosition !== null ? <DeltaBadge value={row.pastPosition - row.position} /> : null}
                </span>
              ),
          },
          {
            key: 'google',
            header: 'Google avg',
            label: 'Search Console average position over the last 7 days',
            width: '136px',
            align: 'end',
            render: (row) => <GooglePositionCell google={row.google} tracked={row.position} isLinked={Boolean(searchConsoleSnapshot)} />,
          },
          {
            key: 'volume',
            header: 'Volume',
            width: '72px',
            align: 'end',
            render: (row) =>
              row.monthlyVolume === null ? (
                <span className={styles.missing}>—</span>
              ) : (
                <span className={styles.number}>{formatCompact(row.monthlyVolume)}</span>
              ),
          },
          {
            key: 'traffic',
            header: 'Est. traffic',
            label: 'Estimated visits a month at the current position',
            width: '84px',
            align: 'end',
            render: (row) =>
              row.estimatedTraffic === null ? (
                <span className={styles.missing}>—</span>
              ) : (
                <span className={styles.number}>{formatCompact(row.estimatedTraffic)}/mo</span>
              ),
          },
          { key: 'serp', header: 'SERP features', width: 'minmax(150px, 1.2fr)', render: (row) => <SerpFeatureIcons features={row.serpFeatures} /> },
          ...(canEdit
            ? [
                {
                  key: 'remove',
                  header: '',
                  label: 'Remove',
                  width: '76px',
                  align: 'end' as const,
                  render: (row: TrackedKeywordRow) => (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove.mutate(row.tracked.id, { onSuccess: () => showToast(`Stopped tracking “${row.tracked.keyword}”.`) })}
                    >
                      Remove
                    </Button>
                  ),
                },
              ]
            : []),
        ];

        return (
          <>
            <Card padding="list" stacked={false}>
              <div className={styles.usage}>
                <div className={styles.usageHeader}>
                  <Text variant="label">{`${formatNumber(used)} of ${formatNumber(limit)} keywords for this client`}</Text>
                  <span className={styles.usageActions}>
                    <ButtonLink size="sm" variant="ghost" href={routes.settings('plan')}>
                      Adjust limit →
                    </ButtonLink>
                    {canEdit ? (
                      <Button size="sm" variant="primary" onClick={() => setAddParam('keywords')}>
                        Track keywords +
                      </Button>
                    ) : null}
                  </span>
                </div>
                <ProgressBar value={(used / limit) * 100} color={used / limit > 0.9 ? 'danger' : 'ink'} thickness="thin" label="Keyword allowance used" />
                <DataProvenance items={provenance} label="Where these numbers come from" />
                <div className={styles.filters}>
                  <TextInput
                    appearance="pill"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search tracked keywords or tags"
                    aria-label="Search tracked keywords"
                  />
                  <Select size="sm" options={SORTS} value={sort} onChange={setSort} aria-label="Sort tracked keywords" />
                </div>
                {tags.length ? <FilterChips options={tagOptions} value={tagFilter} onChange={setTagFilter} label="Filter by tag" /> : null}
                <Text variant="caption">
                  Highlighted SERP icons are features this client already appears in; the others are on the results page and open to win.
                </Text>
              </div>
              <DataTable
                label="Tracked keywords"
                columns={columns}
                rows={rows}
                rowKey={(row) => row.tracked.id}
                minWidth={1180}
                emptyMessage={
                  query || tagFilter !== ALL_TAGS
                    ? 'No tracked keywords match these filters.'
                    : canEdit
                      ? 'No keywords tracked yet — use Track keywords + to add some.'
                      : 'No keywords tracked yet.'
                }
              />
            </Card>
            <Modal isOpen={isAdding} onClose={() => setAddParam(null)} label="Add keywords to track" width="md">
              <div className={styles.addDialog}>
                <h2 className={styles.dialogTitle}>Add keywords to track</h2>
                <TrackKeywordsForm
                  clientId={clientId}
                  existingTags={tags}
                  remainingAllowance={Math.max(0, limit - used)}
                  onTrack={async (entries) => ({ added: (await add.mutateAsync(entries)).length })}
                  onTracked={() => setAddParam(null)}
                />
              </div>
            </Modal>
          </>
        );
      }}
    </QueryBoundary>
  );
}

/** Google's average position from Search Console: last 7 days, the change on the week before, and 12 weeks of trend. */
function GooglePositionCell({ google, tracked, isLinked }: { google: SearchConsolePosition | null; tracked: number | null; isLinked: boolean }) {
  if (!google || google.position === null) {
    const reason = !isLinked
      ? 'Link Search Console (Dashboard → Data sources) to see Google’s own average position'
      : 'Google didn’t show the site for this keyword in the last 7 days';
    return (
      <span className={styles.missing} title={reason}>
        {isLinked ? 'Not shown' : '—'}
      </span>
    );
  }
  const trend = google.weekly.filter((week): week is number => week !== null);
  const disagrees = positionsDisagree(tracked, google.position);
  return (
    <span
      className={styles.position}
      title={`${google.impressions28d.toLocaleString('en-US')} impressions and ${google.clicks28d.toLocaleString('en-US')} clicks in 28 days`}
    >
      {trend.length > 1 ? (
        <Sparkline values={trend.map((position) => -position)} variant="solid" label="Weekly average position, last 12 weeks" className={styles.googleTrend} />
      ) : null}
      <span
        className={classNames(styles.positionValue, disagrees && styles.disagrees)}
        title={disagrees ? 'Differs from the tracked position by 5 or more places (location, personalization or another page)' : undefined}
      >
        {google.position.toFixed(1)}
      </span>
      {google.change !== null ? <DeltaBadge value={Math.round(google.change)} /> : null}
    </span>
  );
}
