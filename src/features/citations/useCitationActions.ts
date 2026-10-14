'use client';

import { useToast } from '@/components/ui';
import { useCitationMutations } from '@/data/hooks/useCitationQueries';
import type { BusinessLocation, CampaignStatus, DirectoryListing, LocationDetails, NewCitationCampaign } from '@/domain/citations/citations';
import { needsFix } from '@/domain/citations/citations';
import { directoryOf } from '@/domain/citations/directoryCatalog';
import { pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';

const CAMPAIGN_STATUS_MESSAGES: Record<CampaignStatus, string> = {
  draft: 'Campaign moved back to draft.',
  in_progress: 'Campaign started.',
  complete: 'Campaign marked complete.',
};

/** Everything the Citations screen changes, each confirmed with a toast. */
export function useCitationActions() {
  const client = useActiveClient();
  const { showToast } = useToast();
  const mutations = useCitationMutations(client.id);
  const failed = () => showToast('That didn’t save. Please try again.');

  const fixListings = (listings: readonly DirectoryListing[]) => {
    const fixable = listings.filter(needsFix);
    if (!fixable.length) return showToast('Nothing to fix — every listing is accurate or already being verified.');
    mutations.requestFixes.mutate(fixable, {
      onSuccess: () =>
        showToast(
          fixable.length === 1
            ? `Fix sent to ${directoryOf(fixable[0].directoryKey).name}. It shows as pending until they confirm.`
            : `${pluralize(fixable.length, 'fix', 'fixes')} sent. Listings show as pending until each directory confirms.`,
        ),
      onError: failed,
    });
  };

  const saveLocation = (details: LocationDetails, existing: { locationId: string } | { position: number }, onSaved: (saved: BusinessLocation) => void) => {
    const callbacks = {
      onSuccess: (saved: BusinessLocation) => {
        showToast(
          'locationId' in existing ? 'Master details saved. Fixes use them from now on.' : `${details.name} added. Start a build campaign to get it listed.`,
        );
        onSaved(saved);
      },
      onError: failed,
    };
    if ('locationId' in existing) mutations.updateLocation.mutate({ locationId: existing.locationId, details }, callbacks);
    else mutations.addLocation.mutate({ details, position: existing.position }, callbacks);
  };

  const createCampaign = (campaign: NewCitationCampaign, onCreated: () => void) =>
    mutations.createCampaign.mutate(campaign, {
      onSuccess: () => {
        showToast(campaign.status === 'draft' ? `“${campaign.name}” saved as a draft.` : `“${campaign.name}” started.`);
        onCreated();
      },
      onError: failed,
    });

  const setCampaignStatus = (campaignId: string, status: CampaignStatus) =>
    mutations.updateCampaignStatus.mutate({ campaignId, status }, { onSuccess: () => showToast(CAMPAIGN_STATUS_MESSAGES[status]), onError: failed });

  return {
    fixListings,
    saveLocation,
    createCampaign,
    setCampaignStatus,
    isFixing: mutations.requestFixes.isPending,
    isSavingLocation: mutations.addLocation.isPending || mutations.updateLocation.isPending,
    isCreatingCampaign: mutations.createCampaign.isPending,
  };
}
