import { Badge, Button, Card, CardHeader, DataTable, type DataTableColumn } from '@/components/ui';
import { LOG_ANALYSIS_STATUS_INFO, type LogAnalysis } from '@/domain/serverLogs/logSummary';
import { formatBytes, formatNumber, formatRelativeTimeInline } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { formatPeriod } from './logLabels';
import styles from './ServerLogs.module.scss';

const TONE_COLORS: Record<(typeof LOG_ANALYSIS_STATUS_INFO)[keyof typeof LOG_ANALYSIS_STATUS_INFO]['tone'], PaletteColor> = {
  neutral: 'muted',
  info: 'chart-2',
  success: 'success',
  danger: 'danger',
};

type LogAnalysisHistoryProps = { analyses: readonly LogAnalysis[]; canEdit: boolean; onDelete: (analysis: LogAnalysis) => void };

/** Every uploaded log for the client, newest first. */
export function LogAnalysisHistory({ analyses, canEdit, onDelete }: LogAnalysisHistoryProps) {
  const columns: DataTableColumn<LogAnalysis>[] = [
    { key: 'file', header: 'File', width: 'minmax(200px, 2fr)', render: (row) => <span className={styles.fileName}>{row.fileName}</span> },
    {
      key: 'status',
      header: 'Status',
      width: '110px',
      render: (row) => <Badge color={TONE_COLORS[LOG_ANALYSIS_STATUS_INFO[row.status].tone]}>{LOG_ANALYSIS_STATUS_INFO[row.status].label}</Badge>,
    },
    {
      key: 'period',
      header: 'Covers (UTC)',
      width: '150px',
      render: (row) => (row.periodStart && row.periodEnd ? formatPeriod(row.periodStart, row.periodEnd) : '—'),
    },
    { key: 'requests', header: 'Requests', width: '100px', align: 'end', render: (row) => (row.parsedLines ? formatNumber(row.parsedLines) : '—') },
    { key: 'size', header: 'Size', width: '84px', align: 'end', render: (row) => formatBytes(row.fileBytes) },
    { key: 'uploaded', header: 'Uploaded', width: '110px', align: 'end', render: (row) => formatRelativeTimeInline(row.createdAt) },
    {
      key: 'actions',
      header: '',
      label: 'Actions',
      width: '84px',
      align: 'end',
      render: (row) =>
        canEdit && row.status !== 'running' ? (
          <Button size="sm" variant="ghost" onClick={() => onDelete(row)} aria-label={`Delete ${row.fileName}`}>
            Delete
          </Button>
        ) : null,
    },
  ];
  return (
    <Card padding="list" stacked={false}>
      <div className={styles.listHeader}>
        <CardHeader title="Uploaded logs" description="Only totals are kept. Each file is deleted from storage once it has been analysed." />
      </div>
      <DataTable label="Uploaded logs" columns={columns} rows={analyses} rowKey={(row) => row.id} minWidth={760} />
    </Card>
  );
}
