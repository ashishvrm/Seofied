'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import type { BusinessLocation } from '@/domain/citations/citations';
import type { GridScan } from '@/domain/datasets/localDatasets';
import { gridPointLimitSetting, gridTrackingSetting, type Coordinate, type GridTracking } from '@/domain/local/localGridTracking';
import {
  draftForLocation,
  locationGridTrackingSetting,
  otherLocationsMonthlyPoints,
  trackingForLocation,
  type ResolvedTracking,
} from '@/domain/local/locationGridTracking';
import { useActiveClient } from '../workspace/ActiveClientProvider';

export type LocationTracking = { location: BusinessLocation; isFirst: boolean } & ResolvedTracking;

/**
 * Every location's grid tracking, and an editable draft for the one being edited. Saving writes
 * that location's grid; the monthly quota covers all locations together.
 */
export function useGridTracking(locations: readonly BusinessLocation[], scans: readonly GridScan[]) {
  const client = useActiveClient();
  const { showToast } = useToast();
  const saved = useSetting(locationGridTrackingSetting, client.id);
  const original = useSetting(gridTrackingSetting, client.id);
  const pointLimit = useSetting(gridPointLimitSetting, client.id);
  const [draft, setDraft] = useState<{ locationId: string; tracking: GridTracking } | null>(null);

  const trackings: LocationTracking[] = locations.map((location, index) => ({
    location,
    isFirst: index === 0,
    ...trackingForLocation({ id: location.id, isFirst: index === 0, address: location.address }, saved.value, original.value, scans),
  }));

  /** Opens a location's grid for editing; a location without one (a new location, say) starts from the client's usual settings. */
  const startEditing = (location: BusinessLocation) => {
    const entry = trackings.find((candidate) => candidate.location.id === location.id);
    setDraft({ locationId: location.id, tracking: entry?.tracking ?? draftForLocation(original.value, location.address) });
  };

  const save = () => {
    if (!draft) return;
    saved.save(
      { ...saved.value, [draft.locationId]: draft.tracking },
      {
        onSuccess: () => {
          setDraft(null);
          showToast('Tracking saved. The next scan of this location uses these settings.');
        },
        onError: () => showToast('That didn’t save. Please try again.'),
      },
    );
  };

  const moveCenter = (coordinate: Coordinate) => {
    if (!draft) return;
    setDraft({ ...draft, tracking: { ...draft.tracking, center: { ...draft.tracking.center, ...coordinate } } });
  };

  return {
    trackings,
    monthlyPointLimit: pointLimit.value,
    /** Points the other locations already use each month. */
    otherMonthlyPoints: (locationId: string) =>
      otherLocationsMonthlyPoints(
        trackings.map((entry) => ({ locationId: entry.location.id, tracking: entry.tracking })),
        locationId,
      ),
    draft,
    startEditing,
    updateDraft: (tracking: GridTracking) => draft && setDraft({ ...draft, tracking }),
    cancelEditing: () => setDraft(null),
    moveCenter,
    save,
    isSaving: saved.isSaving,
  };
}
