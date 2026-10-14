'use client';

import { Card, CardHeader, DataTable, StatusDot, type DataTableColumn } from '@/components/ui';
import type { GridScan } from '@/domain/datasets/localDatasets';
import { scansForLocation } from '@/domain/local/locationGridTracking';
import { rankBand, RankGrid } from '@/domain/local/RankGrid';
import { formatShortDate } from '@/lib/format/formatters';
import type { LocationTracking } from '../useGridTracking';
import { RANK_BAND_COLORS } from './RankMapCard';
import styles from './LocationsComparisonCard.module.scss';

type LocationRow = {
  entry: LocationTracking;
  keywords: { keyword: string; topThreeShare: number; averageRank: number | null }[];
  averageShare: number | null;
  scannedAt: string | null;
};

/** Every location side by side: how much of its map is top 3, keyword by keyword. Choosing a row opens its map. */
export function LocationsComparisonCard({
  trackings,
  scans,
  onOpen,
}: {
  trackings: readonly LocationTracking[];
  scans: readonly GridScan[];
  onOpen: (locationId: string) => void;
}) {
  const rows: LocationRow[] = trackings.map((entry) => {
    const own = scansForLocation(scans, { id: entry.location.id, isFirst: entry.isFirst });
    const keywords = own.map((scan) => {
      const grid = new RankGrid(scan.center, scan.gridSize, scan.spacingMiles, scan.ranks);
      return { keyword: scan.keyword, topThreeShare: grid.topThreeShare(), averageRank: grid.averageRank() };
    });
    return {
      entry,
      keywords,
      averageShare: keywords.length ? Math.round(keywords.reduce((total, keyword) => total + keyword.topThreeShare, 0) / keywords.length) : null,
      scannedAt:
        own
          .map((scan) => scan.scannedAt)
          .sort()
          .at(-1) ?? null,
    };
  });

  const columns: DataTableColumn<LocationRow>[] = [
    {
      key: 'location',
      header: 'Location',
      width: 'minmax(180px, 1.2fr)',
      render: (row) => (
        <span className={styles.location}>
          <span className={styles.name}>{row.entry.location.name}</span>
          <span className={styles.address}>{row.entry.location.address}</span>
        </span>
      ),
    },
    {
      key: 'share',
      header: 'Top 3 coverage',
      width: '120px',
      align: 'end',
      render: (row) =>
        row.averageShare === null ? <span className={styles.muted}>No scans yet</span> : <span className={styles.share}>{row.averageShare}%</span>,
    },
    {
      key: 'keywords',
      header: 'By keyword (average map rank)',
      width: 'minmax(260px, 2fr)',
      render: (row) =>
        row.keywords.length ? (
          <span className={styles.keywords}>
            {row.keywords.map((keyword) => (
              <span key={keyword.keyword} className={styles.keyword}>
                <StatusDot color={RANK_BAND_COLORS[rankBand(keyword.averageRank === null ? null : Math.round(keyword.averageRank))]} size="sm" />
                {keyword.keyword} {keyword.averageRank === null ? '—' : `#${keyword.averageRank.toFixed(1)}`}
              </span>
            ))}
          </span>
        ) : (
          <span className={styles.muted}>{row.entry.tracking ? 'Waiting for the first scan' : 'Grid not set up'}</span>
        ),
    },
    { key: 'scanned', header: 'Last scan', width: '90px', render: (row) => (row.scannedAt ? formatShortDate(row.scannedAt) : '—') },
  ];

  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <CardHeader title="All locations" description="Share of each location’s map where it shows in the top 3. Choose a location to open its map." />
      </div>
      <DataTable
        label="Locations compared"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.entry.location.id}
        onSelectRow={(row) => onOpen(row.entry.location.id)}
        minWidth={720}
        emptyMessage="No locations yet."
      />
    </Card>
  );
}
