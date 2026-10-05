'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Accent, Button, Page, ScreenHero, SegmentedControl, StackedBar } from '@/components/ui';
import { rankingChangesDataset, rankingOverviewDataset } from '@/domain/datasets/rankingDatasets';
import { positionBandColor } from '@/domain/rankings/searchClicks';
import { formatNumber } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { RankingChanges } from './components/RankingChanges';
import { RankingsOverview } from './components/RankingsOverview';
import { TrackedKeywordsPanel } from './components/TrackedKeywordsPanel';
import styles from './RankingsScreen.module.scss';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'changes', label: 'Gains & losses' },
  { value: 'tracked', label: 'Tracked keywords' },
] as const;

type RankingsTab = (typeof TABS)[number]['value'];

/** Where the client ranks, what moved and why, and which keywords are tracked. The tab lives in the URL (?tab=). */
export function RankingsScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: RankingsTab = TABS.find((option) => option.value === searchParams.get('tab'))?.value ?? 'overview';
  const openTab = (next: RankingsTab) => router.replace(next === 'overview' ? pathname : `${pathname}?tab=${next}`, { scroll: false });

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
                <Button size="sm" onClick={() => openTab('tracked')}>
                  + Track keywords
                </Button>
              ) : null}
            </div>

            {tab === 'overview' ? <RankingsOverview overview={overview} clientId={client.id} /> : null}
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
          </>
        )}
      </DatasetBoundary>
    </Page>
  );
}
