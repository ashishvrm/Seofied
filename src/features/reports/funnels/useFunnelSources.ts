'use client';

import { useMemo } from 'react';
import { useReviewsQuery } from '@/data/hooks/useBusinessProfileQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { ga4Dataset, searchConsoleDataset } from '@/domain/datasets/analyticsDatasets';
import { profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import type { FunnelSources } from '@/domain/funnels/FunnelCalculator';

/** Everything a funnel can be measured from, for one client; `isLoading` until the first answers arrive. */
export function useFunnelSources(clientId: string): { sources: FunnelSources; isLoading: boolean } {
  const ga4 = useDatasetQuery(ga4Dataset, clientId);
  const searchConsole = useDatasetQuery(searchConsoleDataset, clientId);
  const profile = useDatasetQuery(profilePerformanceDataset, clientId);
  const reviews = useReviewsQuery(clientId);
  const sources = useMemo<FunnelSources>(
    () => ({
      ga4: ga4.data?.value,
      searchConsole: searchConsole.data?.value,
      profilePerformance: profile.data?.value,
      reviewDates: reviews.data?.map((review) => review.postedAt),
    }),
    [ga4.data, searchConsole.data, profile.data, reviews.data],
  );
  return { sources, isLoading: ga4.isPending || searchConsole.isPending || profile.isPending || reviews.isPending };
}
