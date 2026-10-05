'use client';

import { Sparkline } from '@/components/charts/Sparkline/Sparkline';
import { Card, DataTable, DeltaBadge, LoadingState, StatusDot, type DataTableColumn } from '@/components/ui';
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

  const columns: DataTableColumn<ClientSummary>[] = [
    {
      key: 'attention',
      header: '',
      label: 'Attention',
      width: '14px',
      render: (client) => <StatusDot color={ATTENTION_DOT[summarizeAttention(client.attentionLevel).level]} />,
    },
    {
      key: 'client',
      header: 'Client',
      width: 'minmax(180px, 1.1fr)',
      render: (client) => (
        <>
          <span className={styles.name}>{client.name}</span>
          <span className={styles.industry}>
            {client.industry} · {pluralize(client.sitesCount, 'site')}
          </span>
        </>
      ),
    },
    { key: 'note', header: 'What’s going on', width: 'minmax(240px, 2fr)', render: (client) => client.statusNote },
    {
      key: 'status',
      header: '',
      label: 'Status',
      width: '110px',
      render: (client) => {
        const attention = summarizeAttention(client.attentionLevel);
        return <span className={classNames(styles.tag, styles[attention.level])}>{attention.label}</span>;
      },
    },
    {
      key: 'visibility',
      header: 'Visibility',
      width: '150px',
      render: (client) => (
        <span className={styles.visibility}>
          <span className={styles.visibilityValue}>{client.visibilityScore.toFixed(1)}%</span>
          <DeltaBadge value={client.visibilityChange} suffix=" pts" />
        </span>
      ),
    },
    {
      key: 'trend',
      header: '90 days',
      width: '100px',
      render: (client) => <Sparkline values={trends?.get(client.id)?.weeklyVisibility ?? []} label={`${client.name} visibility over 90 days`} />,
    },
    { key: 'health', header: 'Health', width: '60px', render: (client) => <span className={styles.metric}>{client.healthScore}</span> },
    { key: 'ai', header: 'AI', width: '60px', render: (client) => <span className={styles.metric}>{client.aiShare}%</span> },
  ];

  return (
    <Card padding="list" stacked={false} className={styles.card}>
      {isLoading ? (
        <LoadingState message="Loading clients…" />
      ) : (
        <DataTable
          label="Clients"
          columns={columns}
          rows={clients}
          rowKey={(client) => client.id}
          rowHref={(client) => routes.clientScreen(client.id, 'overview')}
          minWidth={880}
        />
      )}
    </Card>
  );
}
