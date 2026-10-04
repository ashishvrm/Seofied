'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { KpiTile } from '@/components/data/KpiTile/KpiTile';
import { overviewKpisDataset } from '@/domain/datasets/overviewDatasets';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './HeadlineKpis.module.scss';

const KPI_COLORS: readonly PaletteColor[] = ['chart-1', 'chart-2', 'chart-3', 'chart-6'];

/** The four headline numbers with their trends. */
export function HeadlineKpis({ clientId }: { clientId: string }) {
  return (
    <DatasetBoundary definition={overviewKpisDataset} ownerId={clientId}>
      {({ items }) => (
        <div className={styles.grid}>
          {items.map((kpi, index) => (
            <KpiTile
              key={kpi.key}
              label={kpi.label}
              value={kpi.value}
              format={kpi.format}
              change={kpi.change}
              changeSuffix={kpi.changeSuffix}
              note={kpi.note}
              explanation={kpi.explanation}
              trend={kpi.trend}
              color={KPI_COLORS[index % KPI_COLORS.length]}
            />
          ))}
        </div>
      )}
    </DatasetBoundary>
  );
}
