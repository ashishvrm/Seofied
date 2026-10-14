'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Accent, ButtonLink, Page, ScreenHero, SegmentedControl, StackedBar } from '@/components/ui';
import { rankingChangesDataset, rankingOverviewDataset } from '@/domain/datasets/rankingDatasets';
import { routes } from '@/domain/navigation/routes';
import { positionBandColor } from '@/domain/rankings/searchClicks';
import { formatNumber } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { CannibalizationPanel } from './components/CannibalizationPanel';
import { RankingChanges } from './components/RankingChanges';
import { RankingsOverview } from './components/RankingsOverview';
import { TrackedKeywordsPanel } from './components/TrackedKeywordsPanel';
import styles from './RankingsScreen.module.scss';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'changes', label: 'Gains & losses' },
  { value: 'tracked', label: 'Tracked keywords' },
  { value: 'cannibalization', label: 'Cannibalization' },
] as const;

/** Where the client ranks, what moved and why, which keywords are tracked, and where its own pages compete. */
export function RankingsScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const [tab, openTab] = useUrlTab(TABS);

  return (
    <Page>
      <DatasetBoundary definition={rankingOverviewDataset} ownerId={client.id}>
        {(overview, refreshedAt) => (
          <>
            <ScreenHero
              eyebrow="Rankings"
              context={`${formatNumber(overview.trackedKeywords)} keywords · ${overview.location} · ${overview.checkCadence}`}
              title={
                <>
                  <Accent>{overview.pageOneGain >= 0 ? `${overview.pageOneGain} more` : `${Math.abs(overview.pageOneGain)} fewer`}</Accent> keywords on page
                  one.
                </>
              }
              description={overview.narrative}
            >
              <StackedBar
                label="Ranking keywords by position"
                segments={overview.bands.map((band, index) => ({ label: band.label, value: band.count, color: positionBandColor(index) }))}
              />
            </ScreenHero>

            <div className={styles.tabs}>
              <SegmentedControl options={TABS} value={tab} onChange={openTab} label="Rankings view" />
              {permissions.canEditClientData && tab !== 'tracked' ? (
                <ButtonLink size="sm" href={routes.clientScreen(client, 'rankings', { tab: 'tracked', add: 'keywords' })}>
                  + Track keywords
                </ButtonLink>
              ) : null}
            </div>

            {tab === 'overview' ? <RankingsOverview overview={overview} /> : null}
            {tab === 'changes' ? (
              <DatasetBoundary definition={rankingChangesDataset} ownerId={client.id}>
                {(changes) => <RankingChanges changes={changes} clientName={client.name} />}
              </DatasetBoundary>
            ) : null}
            {tab === 'tracked' ? (
              <TrackedKeywordsPanel
                clientId={client.id}
                canEdit={permissions.canEditClientData}
                syncedKeywordCount={overview.trackedKeywords}
                syncedAt={refreshedAt}
              />
            ) : null}
            {tab === 'cannibalization' ? <CannibalizationPanel canEdit={permissions.canEditClientData} /> : null}
          </>
        )}
      </DatasetBoundary>
    </Page>
  );
}
