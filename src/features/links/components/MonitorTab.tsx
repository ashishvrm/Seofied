'use client';

import { Badge, Card, DataTable, Switch, Text, type DataTableColumn } from '@/components/ui';
import type { MonitoredLink } from '@/domain/datasets/linkDatasets';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './MonitorTab.module.scss';

const STATUS_INFO: Record<MonitoredLink['status'], { label: string; color: PaletteColor }> = {
  live: { label: 'Live', color: 'success' },
  changed: { label: 'Changed', color: 'chart-4' },
  removed: { label: 'Removed', color: 'danger' },
};

const COLUMNS: DataTableColumn<MonitoredLink>[] = [
  { key: 'page', header: 'Linking page', width: 'minmax(220px, 1.8fr)', render: (link) => <span className={styles.url}>{link.linkingUrl}</span> },
  { key: 'target', header: 'Points to', width: 'minmax(110px, 0.8fr)', render: (link) => <span className={styles.path}>{link.targetPath}</span> },
  { key: 'anchor', header: 'Anchor', width: 'minmax(130px, 1fr)', render: (link) => <span className={styles.anchor}>“{link.anchor}”</span> },
  { key: 'status', header: 'Status', width: '90px', render: (link) => <Badge color={STATUS_INFO[link.status].color}>{STATUS_INFO[link.status].label}</Badge> },
  { key: 'change', header: 'What changed', width: 'minmax(140px, 1fr)', render: (link) => <Text variant="caption">{link.change || '—'}</Text> },
  { key: 'checked', header: 'Checked', width: '80px', render: (link) => <Text variant="caption">{link.checkedLabel}</Text> },
];

type MonitorTabProps = {
  links: readonly MonitoredLink[];
  alertsEnabled: boolean;
  canEdit: boolean;
  onAlertsChange: (enabled: boolean) => void;
};

/** Earned links re-checked daily, so a removed or downgraded link is noticed while it can still be recovered. */
export function MonitorTab({ links, alertsEnabled, canEdit, onAlertsChange }: MonitorTabProps) {
  const problems = links.filter((link) => link.status !== 'live').length;
  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <span className={styles.title}>
          <Text variant="label">Links you’ve earned · checked daily</Text>
          <Text variant="caption">{problems ? `${problems} need attention` : 'All live'}</Text>
        </span>
        <Switch checked={alertsEnabled} onChange={onAlertsChange} disabled={!canEdit}>
          Email me when a link is lost or changed
        </Switch>
      </div>
      <DataTable label="Monitored links" columns={COLUMNS} rows={links} rowKey={(link) => link.linkingUrl} minWidth={860} />
    </Card>
  );
}
