'use client';

import { Accent, Badge, Button, Card, CardHeader, CardRow, Checkbox, DataTable, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { ToxicDomain } from '@/domain/datasets/linkDatasets';
import type { DisavowFileRecord } from '@/domain/links/linkSettings';
import { formatDateTime, pluralize } from '@/lib/format/formatters';
import { toxicityColor } from '../linkColors';
import styles from './DisavowTab.module.scss';

type DisavowRow = { domain: string; toxicity: number | null; reason: string; links: number | null };

type DisavowTabProps = {
  toxicDomains: readonly ToxicDomain[];
  summary: string;
  queue: readonly string[];
  history: readonly DisavowFileRecord[];
  canEdit: boolean;
  onQueueChange: (domains: readonly string[]) => void;
  onGenerate: (domains: readonly string[]) => void;
};

/**
 * Spammy domains and the disavow file. Search Console replaces the whole file on every upload,
 * so each new file carries forward everything already disavowed.
 */
export function DisavowTab({ toxicDomains, summary, queue, history, canEdit, onQueueChange, onGenerate }: DisavowTabProps) {
  const previousDomains = history[0]?.domains ?? [];
  const queued = new Set(queue);
  const alreadyDisavowed = new Set(previousDomains);
  const rows: DisavowRow[] = [
    ...toxicDomains,
    ...queue
      .filter((domain) => !toxicDomains.some((toxic) => toxic.domain === domain))
      .map((domain) => ({
        domain,
        toxicity: null,
        reason: 'Added from Backlinks',
        links: null,
      })),
  ];
  const fileDomains = [...new Set([...previousDomains, ...queue])];
  const newDomains = queue.filter((domain) => !alreadyDisavowed.has(domain));

  const setQueued = (domains: readonly string[], isQueued: boolean) =>
    onQueueChange(isQueued ? [...new Set([...queue, ...domains])] : queue.filter((domain) => !domains.includes(domain)));
  const selectable = rows.filter((row) => !alreadyDisavowed.has(row.domain)).map((row) => row.domain);
  const allSelected = selectable.length > 0 && selectable.every((domain) => queued.has(domain));

  const columns: DataTableColumn<DisavowRow>[] = [
    {
      key: 'select',
      header: canEdit ? <Checkbox checked={allSelected} onChange={(isQueued) => setQueued(selectable, isQueued)} label="Select every spammy domain" /> : '',
      label: 'Select',
      width: '32px',
      render: (row) =>
        alreadyDisavowed.has(row.domain) ? null : (
          <Checkbox
            checked={queued.has(row.domain)}
            onChange={(isQueued) => setQueued([row.domain], isQueued)}
            label={`Disavow ${row.domain}`}
            disabled={!canEdit}
          />
        ),
    },
    {
      key: 'domain',
      header: 'Domain',
      width: 'minmax(170px, 1.3fr)',
      render: (row) => (
        <span className={styles.domain}>
          {row.domain}
          {alreadyDisavowed.has(row.domain) ? <Badge color="muted">In file</Badge> : null}
        </span>
      ),
    },
    {
      key: 'toxicity',
      header: 'Toxicity',
      width: '130px',
      render: (row) =>
        row.toxicity === null ? (
          <Text variant="caption">—</Text>
        ) : (
          <span className={styles.toxicity}>
            <span className={styles.toxicityValue}>{row.toxicity}</span>
            <ProgressBar value={row.toxicity} thickness="thin" color={toxicityColor(row.toxicity)} />
          </span>
        ),
    },
    { key: 'reason', header: 'Why', width: 'minmax(160px, 1.3fr)', render: (row) => <Text variant="caption">{row.reason}</Text> },
    { key: 'links', header: 'Links', width: '60px', align: 'end', render: (row) => (row.links === null ? '—' : row.links) },
  ];

  return (
    <CardRow align="start">
      <Card grow={2} basis={480} padding="list" stacked={false}>
        <div className={styles.header}>
          <CardHeader
            title="Toxic domains"
            headline={
              <>
                {pluralize(toxicDomains.length, 'domain')} look like <Accent>spam.</Accent>
              </>
            }
          />
          <Text variant="caption">{summary}</Text>
        </div>
        <DataTable label="Toxic domains" columns={columns} rows={rows} rowKey={(row) => row.domain} minWidth={620} />
        {canEdit ? (
          <div className={styles.footer}>
            <Text variant="caption">
              {newDomains.length
                ? `${pluralize(newDomains.length, 'new domain')} · the file lists ${pluralize(fileDomains.length, 'domain')} in total`
                : 'Pick the domains to disavow'}
            </Text>
            <Button variant="primary" disabled={!newDomains.length} onClick={() => onGenerate(fileDomains)}>
              Generate disavow file
            </Button>
          </div>
        ) : null}
      </Card>
      <Card grow={1} basis={260}>
        <Text variant="label">History</Text>
        {history.length ? (
          <ul className={styles.history}>
            {history.map((record) => (
              <li key={record.generatedAt} className={styles.historyItem}>
                <span className={styles.historyDate}>{formatDateTime(record.generatedAt)}</span>
                <Text variant="caption">
                  {pluralize(record.domains.length, 'domain')} · {record.generatedBy}
                </Text>
              </li>
            ))}
          </ul>
        ) : (
          <Text variant="caption">No disavow file generated yet.</Text>
        )}
        <Text variant="caption" className={styles.caution}>
          Only disavow links you’re confident are harmful. Google ignores most spam on its own — this is for clear link-farm or paid-link patterns.
        </Text>
      </Card>
    </CardRow>
  );
}
