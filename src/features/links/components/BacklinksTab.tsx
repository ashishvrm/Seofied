'use client';

import { useState } from 'react';
import { Badge, Button, Card, Checkbox, DataTable, FilterChips, Text, TextInput, type DataTableColumn } from '@/components/ui';
import type { Backlink, BacklinkStatus } from '@/domain/datasets/linkDatasets';
import { BACKLINK_FILTER_LABELS, BACKLINK_FILTERS, backlinkKey, countByFilter, filterBacklinks, type BacklinkFilter } from '@/domain/links/backlinkFilter';
import { formatShortDate, pluralize } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { authorityColor } from '../linkColors';
import styles from './BacklinksTab.module.scss';

const STATUS_INFO: Record<BacklinkStatus, { label: string; color: PaletteColor }> = {
  new: { label: 'New', color: 'success' },
  live: { label: 'Live', color: 'chart-2' },
  lost: { label: 'Lost', color: 'chart-4' },
  toxic: { label: 'Toxic', color: 'danger' },
};

type BacklinksTabProps = {
  backlinks: readonly Backlink[];
  canEdit: boolean;
  onExport: (links: readonly Backlink[]) => void;
  onDisavow: (domains: readonly string[]) => void;
};

/** Every link to the site: filter, search, pick rows, then export them or queue their domains for disavowing. */
export function BacklinksTab({ backlinks, canEdit, onExport, onDisavow }: BacklinksTabProps) {
  const [filter, setFilter] = useState<BacklinkFilter>('all');
  const [search, setSearch] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<ReadonlySet<string>>(new Set());
  const counts = countByFilter(backlinks);
  const rows = filterBacklinks(backlinks, filter, search);
  const selected = backlinks.filter((link) => selectedKeys.has(backlinkKey(link)));
  const allVisibleSelected = rows.length > 0 && rows.every((link) => selectedKeys.has(backlinkKey(link)));

  const toggle = (keys: readonly string[], isSelected: boolean) =>
    setSelectedKeys((current) => {
      const next = new Set(current);
      keys.forEach((key) => (isSelected ? next.add(key) : next.delete(key)));
      return next;
    });

  const columns: DataTableColumn<Backlink>[] = [
    {
      key: 'select',
      header: <Checkbox checked={allVisibleSelected} onChange={(isSelected) => toggle(rows.map(backlinkKey), isSelected)} label="Select all shown links" />,
      label: 'Select',
      width: '32px',
      render: (link) => (
        <Checkbox
          checked={selectedKeys.has(backlinkKey(link))}
          onChange={(isSelected) => toggle([backlinkKey(link)], isSelected)}
          label={`Select link from ${link.domain}`}
        />
      ),
    },
    {
      key: 'source',
      header: 'Linking page',
      width: 'minmax(200px, 1.6fr)',
      render: (link) => (
        <span className={styles.source}>
          <span className={styles.domain}>{link.domain}</span>
          <span className={styles.path}>{link.sourcePath}</span>
        </span>
      ),
    },
    { key: 'anchor', header: 'Anchor text', width: 'minmax(140px, 1fr)', render: (link) => <span className={styles.anchor}>“{link.anchor}”</span> },
    { key: 'target', header: 'Points to', width: 'minmax(120px, 0.9fr)', render: (link) => <span className={styles.path}>{link.targetPath}</span> },
    {
      key: 'authority',
      header: 'Authority',
      width: '80px',
      align: 'end',
      render: (link) => <Badge color={authorityColor(link.authority)}>{link.authority}</Badge>,
    },
    { key: 'follow', header: 'Type', width: '80px', render: (link) => <Text variant="caption">{link.isFollow ? 'Follow' : 'Nofollow'}</Text> },
    { key: 'seen', header: 'First seen', width: '80px', render: (link) => <Text variant="caption">{formatShortDate(link.firstSeen)}</Text> },
    {
      key: 'status',
      header: 'Status',
      width: '80px',
      render: (link) => <Badge color={STATUS_INFO[link.status].color}>{STATUS_INFO[link.status].label}</Badge>,
    },
  ];

  return (
    <Card padding="list" stacked={false}>
      <div className={styles.toolbar}>
        <FilterChips
          options={BACKLINK_FILTERS.map((value) => ({ value, label: BACKLINK_FILTER_LABELS[value], count: counts[value] }))}
          value={filter}
          onChange={setFilter}
          label="Filter backlinks"
        />
        <TextInput
          appearance="pill"
          className={styles.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search domain, anchor or page"
          aria-label="Search backlinks"
        />
      </div>
      {selected.length ? (
        <div className={styles.selectionBar} role="status">
          <span>{pluralize(selected.length, 'link')} selected</span>
          <Button size="sm" onClick={() => onExport(selected)}>
            Export CSV
          </Button>
          {canEdit ? (
            <Button
              size="sm"
              onClick={() => {
                onDisavow(selected.map((link) => link.domain));
                setSelectedKeys(new Set());
              }}
            >
              Add to disavow
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" onClick={() => setSelectedKeys(new Set())}>
            Clear
          </Button>
        </div>
      ) : null}
      <DataTable label="Backlinks" columns={columns} rows={rows} rowKey={backlinkKey} minWidth={960} emptyMessage="No links match that filter." />
    </Card>
  );
}
