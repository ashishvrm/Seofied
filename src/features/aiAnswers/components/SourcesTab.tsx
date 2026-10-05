'use client';

import { DonutChart } from '@/components/charts';
import { AiInsight, Badge, Button, Card, CardHeader, CardRow, DataTable, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { aiSourcesDataset, CitedSource } from '@/domain/datasets/aiAnswerDatasets';
import { formatNumber } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import styles from './SourcesTab.module.scss';

type Sources = DatasetValue<typeof aiSourcesDataset>;

/** The domains AI assistants cite for the client's questions, and how to show up there. */
export function SourcesTab({ sources, canEdit, onAddTask }: { sources: Sources; canEdit: boolean; onAddTask: (source: CitedSource) => void }) {
  const mostCited = Math.max(1, ...sources.items.map((source) => source.citations));
  const columns: DataTableColumn<CitedSource>[] = [
    { key: 'domain', header: 'Domain', width: 'minmax(140px, 1fr)', render: (source) => <span className={styles.domain}>{source.domain}</span> },
    { key: 'kind', header: 'Type', width: '90px', render: (source) => <Text variant="caption">{source.kind}</Text> },
    {
      key: 'citations',
      header: 'Citations',
      width: '150px',
      render: (source) => (
        <span className={styles.citations}>
          <ProgressBar value={(source.citations / mostCited) * 100} thickness="thin" />
          <span>{formatNumber(source.citations)}</span>
        </span>
      ),
    },
    {
      key: 'present',
      header: 'You there?',
      width: '80px',
      render: (source) => <Badge color={source.clientPresent ? 'success' : 'chart-5'}>{source.clientPresent ? 'Yes' : 'No'}</Badge>,
    },
    { key: 'action', header: 'What to do', width: 'minmax(200px, 1.6fr)', render: (source) => <span className={styles.action}>{source.action}</span> },
    ...(canEdit
      ? [
          {
            key: 'task',
            header: '',
            label: 'Add task',
            width: '90px',
            align: 'end' as const,
            render: (source: CitedSource) => (
              <Button size="sm" onClick={() => onAddTask(source)}>
                Add task
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <CardRow align="start">
      <Card padding="list" stacked={false} grow={2.2} basis={560}>
        <div className={styles.header}>
          <CardHeader title="Domains AI cites for your questions" headline={sources.headline} />
        </div>
        <DataTable label="Domains cited by AI assistants" columns={columns} rows={sources.items} rowKey={(source) => source.domain} minWidth={760} />
      </Card>
      <Card grow={1} basis={280}>
        <CardHeader title="By source type" />
        <DonutChart
          segments={sources.byKind.map((kind, index) => ({ label: kind.kind, value: kind.citations, color: categoryColor(index) }))}
          centerLabel="citations"
          size={150}
        />
        <AiInsight>{sources.insight}</AiInsight>
      </Card>
    </CardRow>
  );
}
