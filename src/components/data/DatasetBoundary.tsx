'use client';

import type { ReactNode } from 'react';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import type { DatasetDefinition, DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { QueryBoundary } from './QueryBoundary';

type DatasetBoundaryProps<TDefinition extends DatasetDefinition> = {
  definition: TDefinition;
  ownerId: string;
  children: (value: DatasetValue<TDefinition>, refreshedAt: string) => ReactNode;
};

/** Loads one analytics dataset and renders it, or explains where the data will come from. */
export function DatasetBoundary<TDefinition extends DatasetDefinition>({ definition, ownerId, children }: DatasetBoundaryProps<TDefinition>) {
  const query = useDatasetQuery(definition, ownerId);
  return (
    <QueryBoundary query={query} emptyMessage={`No data yet — this fills in once ${definition.source} is connected and synced.`}>
      {(snapshot) => children(snapshot.value, snapshot.refreshedAt)}
    </QueryBoundary>
  );
}
