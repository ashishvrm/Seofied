import { TrendChart } from '@/components/charts';
import { Card, CardHeader, DataTable, EmptyState, type DataTableColumn } from '@/components/ui';
import type { SiteAudit, SiteAuditStatus } from '@/domain/siteAudit/siteAudit';
import { formatDateTime, formatNumber, formatShortDate } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './AuditHistoryTab.module.scss';

const STATUS_LABELS: Record<SiteAuditStatus, string> = { running: 'Running', completed: 'Completed', failed: 'Failed', cancelled: 'Stopped' };

const COLUMNS: readonly DataTableColumn<SiteAudit>[] = [
  { key: 'started', header: 'Started', width: 'minmax(150px, 1.4fr)', render: (audit) => formatDateTime(audit.startedAt) },
  {
    key: 'status',
    header: 'Status',
    width: '110px',
    render: (audit) => (
      <span className={classNames(styles.status, styles[audit.status])} title={audit.failureReason || audit.stoppedEarlyReason || undefined}>
        {STATUS_LABELS[audit.status]}
      </span>
    ),
  },
  { key: 'trigger', header: 'Run by', width: '90px', render: (audit) => (audit.trigger === 'scheduled' ? 'Schedule' : 'Team') },
  { key: 'pages', header: 'Pages', width: '70px', align: 'end', render: (audit) => formatNumber(audit.pagesCrawled) },
  { key: 'score', header: 'Score', width: '64px', align: 'end', render: (audit) => audit.healthScore ?? '—' },
  { key: 'errors', header: 'Errors', width: '70px', align: 'end', render: (audit) => (audit.status === 'completed' ? formatNumber(audit.errorCount) : '—') },
  {
    key: 'warnings',
    header: 'Warnings',
    width: '80px',
    align: 'end',
    render: (audit) => (audit.status === 'completed' ? formatNumber(audit.warningCount) : '—'),
  },
  { key: 'notices', header: 'Notices', width: '70px', align: 'end', render: (audit) => (audit.status === 'completed' ? formatNumber(audit.noticeCount) : '—') },
  { key: 'duration', header: 'Took', width: '70px', align: 'end', render: (audit) => duration(audit) },
];

/** Every audit, and how the score and issue counts moved over time. */
export function AuditHistoryTab({ audits }: { audits: readonly SiteAudit[] }) {
  const completed = audits.filter((audit) => audit.status === 'completed' && audit.healthScore !== null).reverse();
  const labels = chartLabels(completed);
  return (
    <div className={styles.tab}>
      {completed.length >= 2 ? (
        <Card>
          <CardHeader title="Health score over time" description={`${completed.length} completed audits`} />
          <TrendChart
            series={[{ name: 'Health score', color: 'chart-3', values: completed.map((audit) => audit.healthScore ?? 0), filled: true }]}
            labels={labels}
            minimum={0}
            maximum={100}
            height={200}
          />
          <TrendChart
            series={[
              { name: 'Errors', color: 'danger', values: completed.map((audit) => audit.errorCount) },
              { name: 'Warnings', color: 'chart-4', values: completed.map((audit) => audit.warningCount) },
              { name: 'Notices', color: 'chart-2', values: completed.map((audit) => audit.noticeCount), weight: 'thin' },
            ]}
            labels={labels}
            height={180}
          />
        </Card>
      ) : (
        <EmptyState message="Trends appear after the second audit." />
      )}
      <Card padding="list" stacked={false}>
        <DataTable label="Audit history" columns={COLUMNS} rows={audits} rowKey={(audit) => audit.id} minWidth={760} />
      </Card>
    </div>
  );
}

/** Dates, with the time when more than one audit ran on the same day. */
function chartLabels(audits: readonly SiteAudit[]): string[] {
  const dates = audits.map((audit) => formatShortDate(audit.startedAt));
  return audits.map((audit, index) => (dates.indexOf(dates[index]) !== dates.lastIndexOf(dates[index]) ? formatDateTime(audit.startedAt) : dates[index]));
}

function duration(audit: SiteAudit): string {
  if (!audit.finishedAt) return '—';
  const seconds = Math.max(1, Math.round((new Date(audit.finishedAt).getTime() - new Date(audit.startedAt).getTime()) / 1000));
  return seconds < 90 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}
