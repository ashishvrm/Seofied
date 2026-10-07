'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, DataTable, FilterChips, Text, type DataTableColumn } from '@/components/ui';
import {
  CITATION_STATUS_INFO,
  CITATION_STATUSES,
  consistencyScore,
  countByStatus,
  fixActionFor,
  needsFix,
  type BusinessLocation,
  type CitationStatus,
  type DirectoryListing,
} from '@/domain/citations/citations';
import { directoryOf } from '@/domain/citations/directoryCatalog';
import { initialsFor } from '@/domain/workspace/session';
import { pluralize } from '@/lib/format/formatters';
import styles from './CitationAuditTab.module.scss';

type StatusFilter = 'all' | CitationStatus;

type CitationAuditTabProps = {
  locations: readonly BusinessLocation[];
  location: BusinessLocation;
  listings: readonly DirectoryListing[];
  canEdit: boolean;
  isFixing: boolean;
  onSelectLocation: (locationId: string) => void;
  onEditLocation: (location: BusinessLocation) => void;
  onFix: (listings: readonly DirectoryListing[]) => void;
};

/** One location across every directory: what's wrong, how much it matters, and a one-click fix. */
export function CitationAuditTab({ locations, location, listings, canEdit, isFixing, onSelectLocation, onEditLocation, onFix }: CitationAuditTabProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const counts = countByStatus(listings);
  const fixable = listings.filter(needsFix);
  const rows = [...listings]
    .filter((listing) => filter === 'all' || listing.status === filter)
    .sort((first, second) => directoryOf(second.directoryKey).authority - directoryOf(first.directoryKey).authority);

  const columns: DataTableColumn<DirectoryListing>[] = [
    {
      key: 'directory',
      header: 'Directory',
      width: 'minmax(220px, 1.4fr)',
      render: (listing) => {
        const directory = directoryOf(listing.directoryKey);
        return (
          <span className={styles.directory}>
            <span className={styles.directoryMark} aria-hidden="true">
              {initialsFor(directory.name)}
            </span>
            <span className={styles.directoryText}>
              <span className={styles.directoryName}>{directory.name}</span>
              <Text variant="meta">{directory.category}</Text>
            </span>
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: '120px',
      render: (listing) => <Badge color={CITATION_STATUS_INFO[listing.status].color}>{CITATION_STATUS_INFO[listing.status].label}</Badge>,
    },
    { key: 'issue', header: 'What’s wrong', width: 'minmax(220px, 1.6fr)', render: (listing) => listing.issue || '—' },
    { key: 'authority', header: 'Authority', width: '84px', align: 'end', render: (listing) => directoryOf(listing.directoryKey).authority },
    {
      key: 'action',
      header: '',
      label: 'Action',
      width: '150px',
      align: 'end',
      render: (listing) => {
        const action = fixActionFor(listing.status);
        if (!action || !canEdit) return null;
        return (
          <Button size="sm" disabled={isFixing} onClick={() => onFix([listing])}>
            {action}
          </Button>
        );
      },
    },
  ];

  return (
    <>
      <FilterChips
        label="Location"
        options={locations.map((candidate) => ({ value: candidate.id, label: candidate.name }))}
        value={location.id}
        onChange={onSelectLocation}
      />

      <Card>
        <CardHeader
          title="Master listing · source of truth"
          description={`${location.businessName} · ${location.name} · consistency ${consistencyScore(listings)}`}
          action={
            canEdit ? (
              <Button size="sm" onClick={() => onEditLocation(location)}>
                Edit details
              </Button>
            ) : undefined
          }
        />
        <dl className={styles.masterDetails}>
          <MasterDetail label="Address" value={location.address} />
          <MasterDetail label="Phone" value={location.phone} />
          <MasterDetail label="Website" value={location.website || '—'} />
        </dl>
      </Card>

      <Card padding="list" stacked={false}>
        <div className={styles.toolbar}>
          <FilterChips
            label="Listing status"
            options={[
              { value: 'all' as const, label: 'All', count: listings.length },
              ...CITATION_STATUSES.map((status) => ({ value: status, label: CITATION_STATUS_INFO[status].label, count: counts[status] })),
            ]}
            value={filter}
            onChange={setFilter}
          />
          {canEdit && fixable.length > 0 ? (
            <Button size="sm" variant="primary" isBusy={isFixing} onClick={() => onFix(fixable)}>
              Fix {pluralize(fixable.length, 'listing')}
            </Button>
          ) : null}
        </div>
        <DataTable
          label={`Directory listings for ${location.name}`}
          columns={columns}
          rows={rows}
          rowKey={(listing) => listing.id}
          minWidth={820}
          emptyMessage={listings.length ? 'No listings with that status.' : 'This location hasn’t been audited yet.'}
        />
      </Card>
    </>
  );
}

function MasterDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.masterDetail}>
      <dt>
        <Text variant="label">{label}</Text>
      </dt>
      <dd className={styles.masterValue}>{value}</dd>
    </div>
  );
}
