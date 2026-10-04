'use client';

import Link from 'next/link';
import { Sparkline } from '@/components/charts/Sparkline/Sparkline';
import { Card, DeltaBadge, LoadingState, StatusDot } from '@/components/ui';
import { useDatasetForClientsQuery } from '@/data/hooks/useDatasetQueries';
import { summarizeAttention, type ClientSummary } from '@/domain/clients/client';
import { visibilityRecentTrendDataset } from '@/domain/datasets/visibilityDatasets';
import { routes } from '@/domain/navigation/routes';
import { pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ClientTable.module.scss';

const ATTENTION_DOT: Record<ReturnType<typeof summarizeAttention>['level'], PaletteColor> = {
  needs_you: 'danger',
  one_thing: 'ink',
  all_good: 'border-strong',
};

/** The portfolio table: one row per client with status, visibility trend, health and AI share. */
export function ClientTable({ clients, isLoading }: { clients: ClientSummary[]; isLoading: boolean }) {
  const trends = useDatasetForClientsQuery(
    visibilityRecentTrendDataset,
    clients.map((client) => client.id),
  ).data;

  return (
    <Card padding="list" stacked={false} className={styles.card}>
      <div className={styles.table} role="table" aria-label="Clients">
        <div className={classNames(styles.row, styles.header)} role="row">
          <span role="columnheader" aria-label="Attention" />
          <span role="columnheader">Client</span>
          <span role="columnheader">What’s going on</span>
          <span role="columnheader" aria-label="Status" />
          <span role="columnheader">Visibility</span>
          <span role="columnheader">90 days</span>
          <span role="columnheader">Health</span>
          <span role="columnheader">AI</span>
        </div>
        {isLoading ? <LoadingState message="Loading clients…" /> : null}
        {clients.map((client) => {
          const attention = summarizeAttention(client.attentionLevel);
          return (
            <Link key={client.id} href={routes.clientScreen(client.id, 'overview')} className={classNames(styles.row, styles.clientRow)} role="row">
              <span role="cell">
                <StatusDot color={ATTENTION_DOT[attention.level]} />
              </span>
              <span role="cell">
                <span className={styles.name}>{client.name}</span>
                <span className={styles.industry}>
                  {client.industry} · {pluralize(client.sitesCount, 'site')}
                </span>
              </span>
              <span role="cell" className={styles.status}>
                {client.statusNote}
              </span>
              <span role="cell">
                <span className={classNames(styles.tag, styles[attention.level])}>{attention.label}</span>
              </span>
              <span role="cell" className={styles.visibility}>
                <span className={styles.visibilityValue}>{client.visibilityScore.toFixed(1)}%</span>
                <DeltaBadge value={client.visibilityChange} suffix=" pts" />
              </span>
              <span role="cell">
                <Sparkline values={trends?.get(client.id)?.weeklyVisibility ?? []} label={`${client.name} visibility over 90 days`} />
              </span>
              <span role="cell" className={styles.metric}>
                {client.healthScore}
              </span>
              <span role="cell" className={styles.metric}>
                {client.aiShare}%
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
