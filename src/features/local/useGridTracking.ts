'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { gridPointLimitSetting, gridTrackingSetting, type Coordinate, type GridTracking } from '@/domain/local/localGridTracking';
import { useActiveClient } from '../workspace/ActiveClientProvider';

/** The saved grid tracking plus an editable draft while the settings panel is open. */
export function useGridTracking() {
  const client = useActiveClient();
  const { showToast } = useToast();
  const tracking = useSetting(gridTrackingSetting, client.id);
  const pointLimit = useSetting(gridPointLimitSetting, client.id);
  const [draft, setDraft] = useState<GridTracking | null>(null);

  const save = () => {
    if (!draft) return;
    tracking.save(draft, {
      onSuccess: () => {
        setDraft(null);
        showToast('Tracking saved. The next scan uses these settings.');
      },
      onError: () => showToast('That didn’t save. Please try again.'),
    });
  };

  const moveCenter = (coordinate: Coordinate) => {
    if (!draft) return;
    setDraft({ ...draft, center: { ...draft.center, ...coordinate } });
  };

  return {
    tracking: tracking.value,
    monthlyPointLimit: pointLimit.value,
    draft,
    isEditing: draft !== null,
    startEditing: () => setDraft(tracking.value),
    updateDraft: setDraft,
    cancelEditing: () => setDraft(null),
    moveCenter,
    save,
    isSaving: tracking.isSaving,
  };
}
