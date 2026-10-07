'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Page, ScreenHero, SegmentedControl } from '@/components/ui';
import { useCitationCampaignsQuery, useDirectoryListingsQuery, useLocationsQuery } from '@/data/hooks/useCitationQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { locationLimitSetting } from '@/domain/citations/citationSettings';
import { needsFix, type BusinessLocation, type DirectoryListing, type LocationDetails } from '@/domain/citations/citations';
import { consistencyHistoryDataset } from '@/domain/datasets/citationDatasets';
import { DIRECTORY_CATALOG } from '@/domain/citations/directoryCatalog';
import { initialsFor } from '@/domain/workspace/session';
import { pluralize } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { CitationAuditTab } from './components/CitationAuditTab';
import { CitationCampaignsTab } from './components/CitationCampaignsTab';
import { CitationLocationsTab } from './components/CitationLocationsTab';
import { CitationOverviewTab } from './components/CitationOverviewTab';
import { LocationDialog } from './components/LocationDialog';
import { NewCampaignDialog } from './components/NewCampaignDialog';
import styles from './CitationsScreen.module.scss';
import { useCitationActions } from './useCitationActions';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'audit', label: 'Audit' },
  { value: 'campaigns', label: 'Campaigns' },
  { value: 'locations', label: 'Locations' },
] as const;

/** Business listings across directories: audit them against the master details, fix them in bulk and run campaigns. */
export function CitationsScreen() {
  const client = useActiveClient();
  const locationsQuery = useLocationsQuery(client.id);
  const listingsQuery = useDirectoryListingsQuery(client.id);

  return (
    <Page>
      <QueryBoundary query={locationsQuery} loadingMessage="Loading locations…">
        {(locations) => (
          <QueryBoundary query={listingsQuery} loadingMessage="Loading listings…">
            {(listings) => <Citations locations={locations} listings={listings} />}
          </QueryBoundary>
        )}
      </QueryBoundary>
    </Page>
  );
}

function Citations({ locations, listings }: { locations: BusinessLocation[]; listings: DirectoryListing[] }) {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const [tab, openTab] = useUrlTab(TABS);
  const searchParams = useSearchParams();
  const [chosenLocationId, setChosenLocationId] = useState<string | null>(searchParams.get('location'));
  const [editingLocation, setEditingLocation] = useState<BusinessLocation | LocationDetails | null>(null);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const actions = useCitationActions();
  const campaignsQuery = useCitationCampaignsQuery(client.id);
  const history = useDatasetQuery(consistencyHistoryDataset, client.id).data?.value;
  const locationLimit = useSetting(locationLimitSetting, client.id).value;
  const auditedLocation = locations.find((location) => location.id === chosenLocationId) ?? locations[0];
  const fixable = listings.filter(needsFix);

  const openAudit = (locationId: string) => {
    setChosenLocationId(locationId);
    openTab('audit');
  };

  const saveLocation = (details: LocationDetails) => {
    if (!editingLocation) return;
    const target = 'id' in editingLocation ? { locationId: editingLocation.id } : { position: locations.length };
    actions.saveLocation(details, target, () => setEditingLocation(null));
  };

  return (
    <>
      <ScreenHero
        eyebrow="Citations"
        context={`Business listings · ${DIRECTORY_CATALOG.length} directories · ${pluralize(locations.length, 'location')}`}
        title={
          <>
            Keep every listing <Accent>right,</Accent> everywhere.
          </>
        }
        description="Wrong phone numbers and duplicate listings confuse Google and customers. Audit them, fix them in bulk, and run campaigns to get listed where it counts."
      >
        {canEdit ? (
          <div className={styles.heroActions}>
            <Button variant="primary" onClick={() => setIsCreatingCampaign(true)} disabled={locations.length === 0}>
              New campaign +
            </Button>
            <Button onClick={() => actions.fixListings(fixable)} isBusy={actions.isFixing} disabled={fixable.length === 0}>
              {fixable.length ? `Fix all ${pluralize(fixable.length, 'issue')}` : 'Nothing to fix'}
            </Button>
          </div>
        ) : null}
      </ScreenHero>

      <SegmentedControl options={TABS} value={tab} onChange={openTab} label="Citations view" />

      {tab === 'overview' ? (
        <QueryBoundary query={campaignsQuery} loadingMessage="Loading campaigns…">
          {(campaigns) => <CitationOverviewTab locations={locations} listings={listings} campaigns={campaigns} history={history} onOpenLocation={openAudit} />}
        </QueryBoundary>
      ) : null}

      {tab === 'audit' && auditedLocation ? (
        <CitationAuditTab
          locations={locations}
          location={auditedLocation}
          listings={listings.filter((listing) => listing.locationId === auditedLocation.id)}
          canEdit={canEdit}
          isFixing={actions.isFixing}
          onSelectLocation={setChosenLocationId}
          onEditLocation={setEditingLocation}
          onFix={actions.fixListings}
        />
      ) : null}

      {tab === 'campaigns' ? (
        <QueryBoundary query={campaignsQuery} loadingMessage="Loading campaigns…">
          {(campaigns) => (
            <CitationCampaignsTab
              campaigns={campaigns}
              canEdit={canEdit}
              onNewCampaign={() => setIsCreatingCampaign(true)}
              onSetStatus={actions.setCampaignStatus}
            />
          )}
        </QueryBoundary>
      ) : null}

      {tab === 'locations' || (tab === 'audit' && !auditedLocation) ? (
        <CitationLocationsTab
          locations={locations}
          listings={listings}
          locationLimit={locationLimit}
          canEdit={canEdit}
          onAudit={openAudit}
          onEdit={setEditingLocation}
          onAdd={() => setEditingLocation({ name: '', businessName: client.name, address: '', phone: '', website: client.primaryDomain ?? '' })}
        />
      ) : null}

      <LocationDialog location={editingLocation} isSaving={actions.isSavingLocation} onSave={saveLocation} onClose={() => setEditingLocation(null)} />
      <NewCampaignDialog
        isOpen={isCreatingCampaign}
        locations={locations}
        listings={listings}
        ownerInitials={initialsFor(session.user.fullName || session.user.email)}
        isSaving={actions.isCreatingCampaign}
        onCreate={(campaign) =>
          actions.createCampaign(campaign, () => {
            setIsCreatingCampaign(false);
            openTab('campaigns');
          })
        }
        onClose={() => setIsCreatingCampaign(false)}
      />
    </>
  );
}
