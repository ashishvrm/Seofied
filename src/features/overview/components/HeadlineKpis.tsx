'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { overviewKpisDataset } from '@/domain/datasets/overviewDatasets';

/** The four headline numbers with their trends. */
export function HeadlineKpis({ clientId }: { clientId: string }) {
  return (
    <DatasetBoundary definition={overviewKpisDataset} ownerId={clientId}>
      {({ items }) => <HeadlineKpiTiles kpis={items} />}
    </DatasetBoundary>
  );
}
