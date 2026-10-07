'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fixRequestNote,
  type BusinessLocation,
  type CampaignStatus,
  type CitationCampaign,
  type DirectoryListing,
  type LocationDetails,
  type NewCitationCampaign,
} from '@/domain/citations/citations';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

const citationsKey = (clientId: string) => [...queryKeys.client(clientId), 'citations'] as const;
export const locationsKey = (clientId: string) => [...citationsKey(clientId), 'locations'] as const;
export const listingsKey = (clientId: string) => [...citationsKey(clientId), 'listings'] as const;
export const campaignsKey = (clientId: string) => [...citationsKey(clientId), 'campaigns'] as const;

export function useLocationsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: locationsKey(clientId), queryFn: () => repositories.citations.listLocations(clientId) });
}

export function useDirectoryListingsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: listingsKey(clientId), queryFn: () => repositories.citations.listListings(clientId) });
}

export function useCitationCampaignsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: campaignsKey(clientId), queryFn: () => repositories.citations.listCampaigns(clientId) });
}

/** Editing locations, sending listing fixes and running campaigns. */
export function useCitationMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();

  const replaceLocation = (saved: BusinessLocation) =>
    queryClient.setQueryData<BusinessLocation[]>(locationsKey(clientId), (locations = []) =>
      locations.some((location) => location.id === saved.id)
        ? locations.map((location) => (location.id === saved.id ? saved : location))
        : [...locations, saved],
    );

  const addLocation = useMutation({
    mutationKey: ['citations', 'addLocation'],
    mutationFn: ({ details, position }: { details: LocationDetails; position: number }) => repositories.citations.addLocation(clientId, details, position),
    onSuccess: replaceLocation,
  });

  const updateLocation = useMutation({
    mutationKey: ['citations', 'updateLocation'],
    mutationFn: ({ locationId, details }: { locationId: string; details: LocationDetails }) => repositories.citations.updateLocation(locationId, details),
    onSuccess: replaceLocation,
  });

  const requestFixes = useOptimisticListMutation<DirectoryListing, readonly DirectoryListing[], DirectoryListing[]>({
    queryKey: listingsKey(clientId),
    mutationKey: ['citations', 'requestFixes'],
    mutationFn: (listings) => repositories.citations.requestFixes(listings),
    applyOptimistically: (listings, fixed) => {
      const fixedIds = new Set(fixed.map((listing) => listing.id));
      return listings.map((listing) =>
        fixedIds.has(listing.id) ? { ...listing, status: 'pending', issue: fixRequestNote(listing.status), fixRequestedAt: new Date().toISOString() } : listing,
      );
    },
  });

  const createCampaign = useMutation({
    mutationKey: ['citations', 'createCampaign'],
    mutationFn: (campaign: NewCitationCampaign) => repositories.citations.createCampaign(clientId, campaign),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignsKey(clientId) }),
  });

  const updateCampaignStatus = useOptimisticListMutation<CitationCampaign, { campaignId: string; status: CampaignStatus }>({
    queryKey: campaignsKey(clientId),
    mutationKey: ['citations', 'updateCampaignStatus'],
    mutationFn: ({ campaignId, status }) => repositories.citations.updateCampaignStatus(campaignId, status),
    applyOptimistically: (campaigns, { campaignId, status }) => campaigns.map((campaign) => (campaign.id === campaignId ? { ...campaign, status } : campaign)),
  });

  return { addLocation, updateLocation, requestFixes, createCampaign, updateCampaignStatus };
}
