'use client';

import { useMemo } from 'react';
import { RankGridMap } from '@/components/maps/RankGridMap/RankGridMap';
import { Card, CardHeader, EmptyState, NoticeBanner, StatusDot } from '@/components/ui';
import type { GridScan } from '@/domain/datasets/localDatasets';
import type { GridTracking } from '@/domain/local/localGridTracking';
import { RANK_BAND_LABELS, type RankBand, type RankGrid } from '@/domain/local/RankGrid';
import { formatDateTime } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './RankMapCard.module.scss';

export const RANK_BAND_COLORS: Record<RankBand, PaletteColor> = {
  'top-three': 'success',
  'first-page': 'chart-4',
  'second-page': 'chart-5',
  'not-ranking': 'border-strong',
};

type RankMapCardProps = {
  keyword: string;
  scan: GridScan | undefined;
  grid: RankGrid | null;
  /** The settings shown on the map: the draft while editing, else the saved tracking. */
  tracking: GridTracking;
  isEditing: boolean;
  onPickCenter: (coordinate: { latitude: number; longitude: number }) => void;
};

/** The latest scan for one keyword on the map, with a legend and a note when settings changed since. */
export function RankMapCard({ keyword, scan, grid, tracking, isEditing, onPickCenter }: RankMapCardProps) {
  const points = useMemo(() => grid?.points() ?? [], [grid]);
  const settingsChanged =
    scan !== undefined &&
    (scan.gridSize !== tracking.gridSize ||
      scan.spacingMiles !== tracking.spacingMiles ||
      scan.center.latitude !== tracking.center.latitude ||
      scan.center.longitude !== tracking.center.longitude);

  return (
    <Card grow={2} basis={480}>
      <CardHeader
        title={scan ? `Rank map · ${scan.gridSize} × ${scan.gridSize}` : 'Rank map'}
        description={scan ? `Scanned ${formatDateTime(scan.scannedAt)} · hover a pin for details` : undefined}
      />
      {settingsChanged ? (
        <NoticeBanner lead="Showing the last scan.">
          The grid {isEditing ? 'you’re editing' : 'you saved'} ({tracking.gridSize} × {tracking.gridSize}, {tracking.spacingMiles} mi apart) is used from the
          next scan.
        </NoticeBanner>
      ) : null}
      {grid ? (
        <RankGridMap
          points={points}
          center={isEditing ? tracking.center : { label: tracking.center.label, ...grid.center }}
          gridSize={grid.size}
          onPickCenter={isEditing ? onPickCenter : undefined}
          label={`Map rankings for “${keyword}”`}
        />
      ) : (
        <EmptyState message={`“${keyword}” hasn’t been scanned yet — the first results arrive after the next scan.`} />
      )}
      <ul className={styles.legend} aria-label="Legend">
        {(Object.keys(RANK_BAND_LABELS) as RankBand[]).map((band) => (
          <li key={band} className={styles.legendItem}>
            <StatusDot color={RANK_BAND_COLORS[band]} />
            {RANK_BAND_LABELS[band]}
          </li>
        ))}
      </ul>
    </Card>
  );
}
