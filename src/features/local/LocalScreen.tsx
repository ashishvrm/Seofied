'use client';

import { useMemo, useState } from 'react';
import { DataProvenance } from '@/components/data/DataProvenance/DataProvenance';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Card, CardRow, EmptyState, FilterChips, NoticeBanner, Page, ScreenHero, Select, Text } from '@/components/ui';
import { useDirectoryListingsQuery, useLocationsQuery } from '@/data/hooks/useCitationQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { locationLimitSetting } from '@/domain/citations/citationSettings';
import type { BusinessLocation, LocationDetails } from '@/domain/citations/citations';
import { marketRanksDataset, rankGridDataset, reviewRatingTrendDataset, type GridScan } from '@/domain/datasets/localDatasets';
import { snapshotState } from '@/domain/datasets/provenance';
import type { GridTracking } from '@/domain/local/localGridTracking';
import { scansForLocation } from '@/domain/local/locationGridTracking';
import { RankGrid } from '@/domain/local/RankGrid';
import { pluralize } from '@/lib/format/formatters';
import { useUrlParam } from '@/lib/hooks/useUrlParam';
import { LocationDialog } from '../citations/components/LocationDialog';
import { useCitationActions } from '../citations/useCitationActions';
import { IntegrationBanner } from '../integrations/IntegrationBanner';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { GridTrackingForm } from './components/GridTrackingForm';
import { LocationsComparisonCard } from './components/LocationsComparisonCard';
import { ListingAccuracyCard, MarketRanksCard, ReviewRatingCard } from './components/LocalInsights';
import { RankMapCard } from './components/RankMapCard';
import styles from './LocalScreen.module.scss';
import { useGridTracking, type LocationTracking } from './useGridTracking';

const ALL_LOCATIONS = 'all';
const BLANK_LOCATION: LocationDetails = { name: '', businessName: '', address: '', phone: '', website: '' };

/** How each of the client's locations ranks across the map, side by side, plus listing accuracy and ratings. */
export function LocalScreen() {
  const client = useActiveClient();
  const locationsQuery = useLocationsQuery(client.id);
  return (
    <Page>
      <QueryBoundary query={locationsQuery} loadingMessage="Loading locations…">
        {(locations) => <LocalRankings locations={locations} />}
      </QueryBoundary>
    </Page>
  );
}

function LocalRankings({ locations }: { locations: BusinessLocation[] }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const scansSnapshot = useDatasetQuery(rankGridDataset, client.id).data;
  const scans = useMemo(() => scansSnapshot?.value.scans ?? [], [scansSnapshot]);
  const gridTracking = useGridTracking(locations, scans);
  const listingsQuery = useDirectoryListingsQuery(client.id);
  const locationLimit = useSetting(locationLimitSetting, client.id).value;
  const citationActions = useCitationActions();
  const [newLocation, setNewLocation] = useState<LocationDetails | null>(null);
  const [requestedScope, setScope] = useUrlParam('location');

  const hasSeveral = locations.length > 1;
  const scope =
    requestedScope === ALL_LOCATIONS && hasSeveral ? ALL_LOCATIONS : (locations.find((location) => location.id === requestedScope)?.id ?? locations[0]?.id);
  const selected = gridTracking.trackings.find((entry) => entry.location.id === scope) ?? null;
  const isAtLimit = locations.length >= locationLimit;

  /** A new location opens straight into setting up its grid. */
  const addLocation = (details: LocationDetails) =>
    citationActions.saveLocation(details, { position: locations.length }, (saved) => {
      setNewLocation(null);
      setScope(saved.id);
      if (canEdit) gridTracking.startEditing(saved);
    });

  const scopeOptions = [
    ...(hasSeveral ? [{ value: ALL_LOCATIONS, label: `All ${locations.length} locations` }] : []),
    ...locations.map((location) => ({ value: location.id, label: location.name })),
  ];

  return (
    <>
      <ScreenHero
        eyebrow="Local"
        context={
          selected ? `How you rank across the map · ${selected.location.name}` : `How you rank across the map · ${pluralize(locations.length, 'location')}`
        }
        title={<HeroTitle selected={selected} trackings={gridTracking.trackings} scans={scans} />}
        description="Each pin is a spot on the map. Green means people searching there see you in the top 3. Every location has its own grid, keywords and schedule."
        actions={
          locations.length ? (
            <span className={styles.heroActions}>
              <Select size="sm" aria-label="Location" options={scopeOptions} value={scope ?? ''} onChange={(value) => setScope(value)} />
              {canEdit ? (
                <Button
                  size="sm"
                  onClick={() => setNewLocation(BLANK_LOCATION)}
                  disabled={isAtLimit}
                  title={isAtLimit ? 'Location limit reached — raise it in Settings → Plan' : undefined}
                >
                  Add location +
                </Button>
              ) : null}
            </span>
          ) : null
        }
      />

      <IntegrationBanner providerKey="google_business_profile">
        Connect Google Business Profile to sync listings, reviews and replies automatically.
      </IntegrationBanner>

      <DataProvenance
        items={[
          {
            label: 'Map rankings',
            source: snapshotState(scansSnapshot) === 'live' ? 'Local grid scans' : 'Needs a rank data provider for live grid scans',
            state: snapshotState(scansSnapshot),
            refreshedAt: scansSnapshot?.refreshedAt,
          },
          { label: 'Locations', source: 'Shared with Citations and Business profiles', state: locations.length ? 'live' : 'missing' },
        ]}
      />

      {!locations.length ? (
        <Card>
          <EmptyState
            message="Add the client’s first business location to track how it ranks on the map. Locations are shared with Citations and Business profiles."
            actionLabel={canEdit ? 'Add a location' : undefined}
            onAction={canEdit ? () => setNewLocation(BLANK_LOCATION) : undefined}
          />
        </Card>
      ) : null}

      {scope === ALL_LOCATIONS ? (
        <LocationsComparisonCard trackings={gridTracking.trackings} scans={scans} onOpen={(locationId) => setScope(locationId)} />
      ) : null}

      {selected ? (
        <LocationGrid
          key={selected.location.id}
          entry={selected}
          scans={scansForLocation(scans, { id: selected.location.id, isFirst: selected.isFirst })}
          gridTracking={gridTracking}
          canEdit={canEdit}
        />
      ) : null}

      <CardRow>
        <DatasetBoundary definition={marketRanksDataset} ownerId={client.id}>
          {({ markets, insight }) => <MarketRanksCard markets={markets} insight={insight} />}
        </DatasetBoundary>
        <QueryBoundary query={listingsQuery} loadingMessage="Loading listings…">
          {(listings) => <ListingAccuracyCard listings={selected ? listings.filter((listing) => listing.locationId === selected.location.id) : listings} />}
        </QueryBoundary>
        <DatasetBoundary definition={reviewRatingTrendDataset} ownerId={client.id}>
          {(trend) => <ReviewRatingCard trend={trend} />}
        </DatasetBoundary>
      </CardRow>

      <LocationDialog location={newLocation} isSaving={citationActions.isSavingLocation} onSave={addLocation} onClose={() => setNewLocation(null)} />
    </>
  );
}

function HeroTitle({ selected, trackings, scans }: { selected: LocationTracking | null; trackings: readonly LocationTracking[]; scans: readonly GridScan[] }) {
  if (!selected) {
    const shares = trackings
      .flatMap((entry) => scansForLocation(scans, { id: entry.location.id, isFirst: entry.isFirst }))
      .map((scan) => new RankGrid(scan.center, scan.gridSize, scan.spacingMiles, scan.ranks).topThreeShare());
    if (!shares.length) return <>Track your locations on the map.</>;
    const average = Math.round(shares.reduce((total, share) => total + share, 0) / shares.length);
    return (
      <>
        Top 3 across <Accent>{average}%</Accent> of the map, on average across {pluralize(trackings.length, 'location')}.
      </>
    );
  }
  return (
    <>
      <Accent>{selected.location.name}</Accent> on the map.
    </>
  );
}

type LocationGridProps = {
  entry: LocationTracking;
  scans: readonly GridScan[];
  gridTracking: ReturnType<typeof useGridTracking>;
  canEdit: boolean;
};

/** One location: its tracking settings, the keyword picker and the rank map. */
function LocationGrid({ entry, scans, gridTracking, canEdit }: LocationGridProps) {
  const draft = gridTracking.draft?.locationId === entry.location.id ? gridTracking.draft.tracking : null;
  const shown = draft ?? entry.tracking;
  const [chosenKeyword, setChosenKeyword] = useState<string | null>(null);

  if (!shown) {
    return (
      <Card>
        <EmptyState
          message={`${entry.location.name} has no grid yet. Choose its keywords and centre the grid on ${entry.location.address || 'its address'} to start scanning.`}
          actionLabel={canEdit ? 'Set up grid tracking' : undefined}
          onAction={canEdit ? () => gridTracking.startEditing(entry.location) : undefined}
        />
      </Card>
    );
  }

  const keyword = chosenKeyword && shown.keywords.includes(chosenKeyword) ? chosenKeyword : shown.keywords[0];
  const scan = scans.find((candidate) => candidate.keyword === keyword);
  const grid = scan ? new RankGrid(scan.center, scan.gridSize, scan.spacingMiles, scan.ranks) : null;
  const isNewGrid = entry.origin === 'none';

  return (
    <>
      <Card>
        <div className={styles.trackingHeader}>
          <span className={styles.trackingSummary}>
            <Text variant="label">Tracking · {entry.location.name}</Text>
            <Text variant="caption">{entry.tracking ? trackingSummary(entry.tracking) : 'Not saved yet'}</Text>
          </span>
          {canEdit && !draft ? (
            <Button size="sm" onClick={() => gridTracking.startEditing(entry.location)}>
              Edit tracking
            </Button>
          ) : null}
        </div>
        {draft && isNewGrid ? (
          <NoticeBanner lead="Centre the grid.">
            Click the map at {entry.location.address || 'the business address'} to centre this location’s grid, then save.
          </NoticeBanner>
        ) : null}
        {draft ? (
          <GridTrackingForm
            draft={draft}
            onDraftChange={gridTracking.updateDraft}
            monthlyPointLimit={gridTracking.monthlyPointLimit}
            otherMonthlyPoints={gridTracking.otherMonthlyPoints(entry.location.id)}
            isSaving={gridTracking.isSaving}
            onSave={gridTracking.save}
            onCancel={gridTracking.cancelEditing}
          />
        ) : null}
        <FilterChips
          label="Keyword"
          options={shown.keywords.map((tracked) => ({ value: tracked, label: tracked }))}
          value={keyword}
          onChange={setChosenKeyword}
        />
        {grid ? (
          <Text variant="caption">
            Top 3 in {grid.topThreeShare()}% of the map for “{keyword}”{grid.averageRank() !== null ? ` · average rank #${grid.averageRank()?.toFixed(1)}` : ''}
            .
          </Text>
        ) : null}
      </Card>
      <RankMapCard keyword={keyword} scan={scan} grid={grid} tracking={shown} isEditing={draft !== null} onPickCenter={gridTracking.moveCenter} />
    </>
  );
}

function trackingSummary(tracking: GridTracking): string {
  return [
    tracking.center.label,
    `${tracking.gridSize} × ${tracking.gridSize} grid`,
    `${tracking.spacingMiles} mi apart`,
    pluralize(tracking.keywords.length, 'keyword'),
    tracking.frequency,
    tracking.device,
  ].join(' · ');
}
