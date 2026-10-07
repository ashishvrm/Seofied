'use client';

import { useMemo, useState } from 'react';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Card, CardRow, FilterChips, Page, ScreenHero, Text } from '@/components/ui';
import { useDirectoryListingsQuery } from '@/data/hooks/useCitationQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { marketRanksDataset, rankGridDataset, reviewRatingTrendDataset } from '@/domain/datasets/localDatasets';
import type { GridTracking } from '@/domain/local/localGridTracking';
import { RankGrid } from '@/domain/local/RankGrid';
import { pluralize } from '@/lib/format/formatters';
import { IntegrationBanner } from '../integrations/IntegrationBanner';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { GridTrackingForm } from './components/GridTrackingForm';
import { ListingAccuracyCard, MarketRanksCard, ReviewRatingCard } from './components/LocalInsights';
import { RankMapCard } from './components/RankMapCard';
import styles from './LocalScreen.module.scss';
import { useGridTracking } from './useGridTracking';

/** How the client ranks across the map, by city, and how accurate its listings and ratings are. */
export function LocalScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const gridTracking = useGridTracking();
  const shown = gridTracking.draft ?? gridTracking.tracking;
  const [chosenKeyword, setChosenKeyword] = useState<string | null>(null);
  const keyword = chosenKeyword && shown.keywords.includes(chosenKeyword) ? chosenKeyword : shown.keywords[0];
  const scans = useDatasetQuery(rankGridDataset, client.id).data?.value.scans;
  const listingsQuery = useDirectoryListingsQuery(client.id);
  const scan = scans?.find((candidate) => candidate.keyword === keyword);
  const grid = useMemo(() => (scan ? new RankGrid(scan.center, scan.gridSize, scan.spacingMiles, scan.ranks) : null), [scan]);
  const area = gridTracking.tracking.center.label.split(',')[0];

  return (
    <Page>
      <ScreenHero
        eyebrow="Local"
        context={`How you rank across the map · ${area}`}
        title={
          grid ? (
            <>
              You’re top 3 in <Accent>{grid.topThreeShare()}%</Accent> of {area} for “{keyword}”.
            </>
          ) : (
            <>
              Waiting for the first scan of <Accent>“{keyword}”</Accent>.
            </>
          )
        }
        description={`Each pin is a spot on the map, about ${shown.spacingMiles} mi apart. Green means people searching there see you in the top 3.`}
      >
        <FilterChips
          label="Keyword"
          options={shown.keywords.map((tracked) => ({ value: tracked, label: tracked }))}
          value={keyword}
          onChange={setChosenKeyword}
        />
      </ScreenHero>

      <IntegrationBanner providerKey="google_business_profile">
        Connect Google Business Profile to sync listings, reviews and replies automatically.
      </IntegrationBanner>

      <Card>
        <div className={styles.trackingHeader}>
          <span className={styles.trackingSummary}>
            <Text variant="label">Tracking settings</Text>
            <Text variant="caption">{trackingSummary(gridTracking.tracking)}</Text>
          </span>
          {permissions.canEditClientData && !gridTracking.isEditing ? (
            <Button size="sm" onClick={gridTracking.startEditing}>
              Edit tracking
            </Button>
          ) : null}
        </div>
        {gridTracking.draft ? (
          <GridTrackingForm
            draft={gridTracking.draft}
            onDraftChange={gridTracking.updateDraft}
            monthlyPointLimit={gridTracking.monthlyPointLimit}
            isSaving={gridTracking.isSaving}
            onSave={gridTracking.save}
            onCancel={gridTracking.cancelEditing}
          />
        ) : null}
      </Card>

      <CardRow>
        <RankMapCard keyword={keyword} scan={scan} grid={grid} tracking={shown} isEditing={gridTracking.isEditing} onPickCenter={gridTracking.moveCenter} />
        <DatasetBoundary definition={marketRanksDataset} ownerId={client.id}>
          {({ markets, insight }) => <MarketRanksCard markets={markets} insight={insight} />}
        </DatasetBoundary>
      </CardRow>

      <CardRow>
        <QueryBoundary query={listingsQuery} loadingMessage="Loading listings…">
          {(listings) => <ListingAccuracyCard listings={listings} clientId={client.id} />}
        </QueryBoundary>
        <DatasetBoundary definition={reviewRatingTrendDataset} ownerId={client.id}>
          {(trend) => <ReviewRatingCard trend={trend} clientId={client.id} />}
        </DatasetBoundary>
      </CardRow>
    </Page>
  );
}

function trackingSummary(tracking: GridTracking): string {
  return [
    `${tracking.gridSize} × ${tracking.gridSize} grid`,
    `${tracking.spacingMiles} mi apart`,
    pluralize(tracking.keywords.length, 'keyword'),
    tracking.frequency,
    tracking.device,
  ].join(' · ');
}
