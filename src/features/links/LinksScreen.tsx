'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Page, ScreenHero, SegmentedControl } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import {
  backlinksDataset,
  linkGapDataset,
  linkProfileDataset,
  monitoredLinksDataset,
  outreachStatsDataset,
  referringDomainsDataset,
  toxicDomainsDataset,
} from '@/domain/datasets/linkDatasets';
import { formatNumber } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { BacklinksTab } from './components/BacklinksTab';
import { DisavowTab } from './components/DisavowTab';
import { LinkOverviewTab } from './components/LinkOverviewTab';
import { MonitorTab } from './components/MonitorTab';
import { OutreachTab } from './components/OutreachTab';
import { ReferringDomainsTab } from './components/ReferringDomainsTab';
import { useLinkActions } from './useLinkActions';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'backlinks', label: 'Backlinks' },
  { value: 'domains', label: 'Referring domains' },
  { value: 'outreach', label: 'Outreach' },
  { value: 'monitor', label: 'Monitor' },
  { value: 'disavow', label: 'Disavow' },
] as const;

/** Other sites that point to the client: the profile, every link, outreach to win more, monitoring and spam clean-up. */
export function LinksScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const [tab, openTab] = useUrlTab(TABS);
  const actions = useLinkActions();
  const gaps = useDatasetQuery(linkGapDataset, client.id).data?.value.items ?? [];
  const backlinks = useDatasetQuery(backlinksDataset, client.id).data?.value.items ?? [];
  const toxic = useDatasetQuery(toxicDomainsDataset, client.id).data?.value;

  return (
    <Page>
      <DatasetBoundary definition={linkProfileDataset} ownerId={client.id}>
        {(profile) => {
          const newThisMonth = profile.kpis.find((kpi) => kpi.key === 'newThisMonth')?.value;
          return (
            <>
              <ScreenHero
                eyebrow="Links"
                context={`Other sites that point to ${client.name}`}
                title={
                  newThisMonth !== undefined ? (
                    <>
                      <Accent>{formatNumber(newThisMonth)} new</Accent> sites linked to you this month.
                    </>
                  ) : (
                    'Your link profile'
                  )
                }
                description={profile.narrative}
              />
              <SegmentedControl options={TABS} value={tab} onChange={openTab} label="Links view" />

              {tab === 'overview' ? (
                <LinkOverviewTab
                  profile={profile}
                  gaps={gaps}
                  backlinks={backlinks}
                  toxicDomainCount={toxic?.items.length ?? 0}
                  pitchedDomains={actions.pitchedDomains}
                  canEdit={canEdit && !actions.isAddingProspects}
                  onPitch={actions.pitchGap}
                  onReviewSpam={() => openTab('disavow')}
                />
              ) : null}
              {tab === 'backlinks' ? (
                <DatasetBoundary definition={backlinksDataset} ownerId={client.id}>
                  {({ items }) => <BacklinksTab backlinks={items} canEdit={canEdit} onExport={actions.exportBacklinks} onDisavow={actions.queueForDisavow} />}
                </DatasetBoundary>
              ) : null}
              {tab === 'domains' ? (
                <DatasetBoundary definition={referringDomainsDataset} ownerId={client.id}>
                  {({ items }) => <ReferringDomainsTab profile={profile} domains={items} />}
                </DatasetBoundary>
              ) : null}
              {tab === 'outreach' ? (
                <QueryBoundary query={actions.prospectsQuery} loadingMessage="Loading outreach…">
                  {(prospects) => (
                    <DatasetBoundary definition={outreachStatsDataset} ownerId={client.id}>
                      {({ campaigns }) => (
                        <OutreachTab
                          prospects={prospects}
                          stats={campaigns}
                          actions={{
                            canEdit,
                            isFindingProspects: actions.isAddingProspects,
                            onFindProspects: (campaign) => actions.findProspects(gaps, campaign),
                            onMove: actions.moveProspect,
                            onDraftFollowUp: actions.draftFollowUp,
                            onMarkSent: actions.markEmailSent,
                          }}
                        />
                      )}
                    </DatasetBoundary>
                  )}
                </QueryBoundary>
              ) : null}
              {tab === 'monitor' ? (
                <DatasetBoundary definition={monitoredLinksDataset} ownerId={client.id}>
                  {({ items }) => (
                    <MonitorTab links={items} alertsEnabled={actions.monitorAlerts.value} canEdit={canEdit} onAlertsChange={actions.monitorAlerts.save} />
                  )}
                </DatasetBoundary>
              ) : null}
              {tab === 'disavow' ? (
                <DatasetBoundary definition={toxicDomainsDataset} ownerId={client.id}>
                  {({ items, summary }) => (
                    <DisavowTab
                      toxicDomains={items}
                      summary={summary}
                      queue={actions.disavowQueue.value}
                      history={actions.disavowHistory.value}
                      canEdit={canEdit}
                      onQueueChange={(domains) => actions.disavowQueue.save([...domains])}
                      onGenerate={actions.generateDisavowFile}
                    />
                  )}
                </DatasetBoundary>
              ) : null}
            </>
          );
        }}
      </DatasetBoundary>
    </Page>
  );
}
