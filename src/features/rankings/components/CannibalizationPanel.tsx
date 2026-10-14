'use client';

import { useState } from 'react';
import { DataProvenance } from '@/components/data/DataProvenance/DataProvenance';
import { Badge, Button, ButtonLink, Card, CardHeader, EmptyState, FilterChips, LoadingState, ProgressBar, StatTile, StatTileRow, Text } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useTrackedKeywordsQuery } from '@/data/hooks/useTrackedKeywordQueries';
import { searchConsoleQueryPagesDataset } from '@/domain/datasets/analyticsDatasets';
import { snapshotState } from '@/domain/datasets/provenance';
import { routes } from '@/domain/navigation/routes';
import {
  CANNIBALIZATION_SEVERITY_LABELS,
  cannibalizationSummary,
  findCannibalization,
  type CannibalizationSeverity,
  type CannibalizedQuery,
} from '@/domain/rankings/cannibalization';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { useWorkActions } from '../../workspace/useWorkActions';
import styles from './CannibalizationPanel.module.scss';

const SEVERITY_COLORS: Record<CannibalizationSeverity, PaletteColor> = { high: 'danger', medium: 'chart-4', low: 'muted' };
const FILTERS = ['all', 'high', 'medium', 'low'] as const;
type Filter = (typeof FILTERS)[number];

/**
 * Keyword cannibalization: queries where several of the client's pages compete in Google, from
 * Search Console's query × page pairs, with the page to keep and what to do with the others.
 */
export function CannibalizationPanel({ canEdit }: { canEdit: boolean }) {
  const client = useActiveClient();
  const snapshotQuery = useDatasetQuery(searchConsoleQueryPagesDataset, client.id);
  const trackedQuery = useTrackedKeywordsQuery(client.id);
  const { addTask, trackKeywords, isSaving } = useWorkActions();
  const [filter, setFilter] = useState<Filter>('all');

  if (snapshotQuery.isPending) return <LoadingState message="Looking for competing pages…" />;
  const snapshot = snapshotQuery.data;
  if (!snapshot) {
    return (
      <Card>
        <EmptyState message="Cannibalization needs Search Console’s query and page data. Link a Search Console property in Settings → Integrations, then sync." />
        <ButtonLink size="sm" href={routes.settings('integrations')}>
          Open integrations →
        </ButtonLink>
      </Card>
    );
  }

  const found = findCannibalization(snapshot.value.rows);
  const summary = cannibalizationSummary(found);
  const tracked = new Set((trackedQuery.data ?? []).map((keyword) => keyword.keyword));
  const visible = filter === 'all' ? found : found.filter((entry) => entry.severity === filter);
  const filterOptions = FILTERS.map((value) => ({
    value,
    label: value === 'all' ? 'All' : CANNIBALIZATION_SEVERITY_LABELS[value],
    count: value === 'all' ? found.length : found.filter((entry) => entry.severity === value).length,
  }));

  return (
    <div className={styles.panel}>
      <Card>
        <CardHeader
          title="Keyword cannibalization"
          headline={found.length ? `${formatNumber(summary.queries)} queries have more than one page competing in Google.` : 'No competing pages found.'}
          description={`Search Console · ${snapshot.value.period}. A query counts when two or more pages each take 10%+ of its impressions and rank in the top 30.`}
        />
        <StatTileRow>
          <StatTile label="Queries affected" value={formatNumber(summary.queries)} />
          <StatTile label="Splitting clicks" value={formatNumber(summary.urgent)} tone={summary.urgent ? 'danger' : 'default'} />
          <StatTile label="Clicks on secondary pages" value={formatCompact(summary.clicksAtStake)} />
          <StatTile label="Pages involved" value={formatNumber(summary.pages)} />
        </StatTileRow>
        <DataProvenance
          items={[
            {
              label: 'Queries & pages',
              source: 'Google Search Console',
              state: snapshotState(snapshot),
              refreshedAt: snapshot.refreshedAt,
            },
          ]}
        />
      </Card>

      {found.length ? <FilterChips options={filterOptions} value={filter} onChange={setFilter} label="Filter by severity" /> : null}

      {visible.map((entry) => (
        <CannibalizedQueryCard
          key={entry.query}
          entry={entry}
          isTracked={tracked.has(entry.query)}
          actions={
            canEdit
              ? {
                  isSaving,
                  onAddTask: () =>
                    addTask({
                      title: `Fix cannibalization for “${entry.query}”: keep ${entry.pages[0].label}`,
                      area: 'rankings',
                      priority: entry.severity === 'high' ? 'high' : 'medium',
                    }),
                  onTrack: () => trackKeywords([{ keyword: entry.query, tag: 'Cannibalization' }]),
                }
              : undefined
          }
        />
      ))}
      {found.length && !visible.length ? <Text variant="caption">Nothing at this severity.</Text> : null}
    </div>
  );
}

type QueryCardProps = {
  entry: CannibalizedQuery;
  isTracked: boolean;
  actions?: { isSaving: boolean; onAddTask: () => void; onTrack: () => void };
};

function CannibalizedQueryCard({ entry, isTracked, actions }: QueryCardProps) {
  return (
    <Card>
      <div className={styles.queryHeader}>
        <span className={styles.queryTitle}>
          <span className={styles.query}>{entry.query}</span>
          <Badge color={SEVERITY_COLORS[entry.severity]}>{CANNIBALIZATION_SEVERITY_LABELS[entry.severity]}</Badge>
          {isTracked ? <Badge color="chart-2">Tracked</Badge> : null}
        </span>
        <span className={styles.queryNumbers}>
          {formatCompact(entry.clicks)} clicks · {formatCompact(entry.impressions)} impressions
        </span>
      </div>
      <ul className={styles.pages} aria-label={`Pages competing for ${entry.query}`}>
        {entry.pages.map((page) => (
          <li key={page.url} className={styles.page}>
            <span className={styles.pageName}>
              <a href={page.url} target="_blank" rel="noreferrer noopener" className={styles.pageLink}>
                {page.label}
              </a>
              {page.isPrimary ? <Badge color="success">Keep</Badge> : null}
            </span>
            <ProgressBar value={page.clickShare} color={page.isPrimary ? 'chart-1' : 'chart-4'} thickness="thin" label={`${page.label} share of clicks`} />
            <span className={styles.pageNumbers}>
              {page.clickShare}% of clicks · #{page.position}
            </span>
          </li>
        ))}
      </ul>
      <p className={styles.advice}>{entry.advice}</p>
      {actions ? (
        <div className={styles.actions}>
          <Button size="sm" onClick={actions.onAddTask} disabled={actions.isSaving}>
            Add a fix task
          </Button>
          {!isTracked ? (
            <Button size="sm" variant="ghost" onClick={actions.onTrack} disabled={actions.isSaving}>
              Track this keyword
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
