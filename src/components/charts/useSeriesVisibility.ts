'use client';

import { useCallback, useState } from 'react';

/** Which chart series the person has hidden by clicking them in the legend. */
export function useSeriesVisibility() {
  const [hiddenSeries, setHiddenSeries] = useState<ReadonlySet<string>>(new Set());
  const toggle = useCallback((name: string) => {
    setHiddenSeries((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);
  return { isHidden: (name: string) => hiddenSeries.has(name), toggle };
}
