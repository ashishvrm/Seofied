'use client';

import { useCallback, useState } from 'react';
import type { ReadinessDimension, ReadinessDimensionKey } from '@/domain/content/ContentReadinessAnalyzer';
import type { ContentInsight } from '@/domain/content/contentInsights';
import { contentWritingApi } from '../contentWritingApi';

export type InsightState = { status: 'loading' } | { status: 'ready'; insight: ContentInsight } | { status: 'failed'; message: string };

/** AI suggestions per readiness area, kept while the editor is open so switching areas doesn't re-ask. */
export function useContentInsights(clientId: string, contentId: string, readDraftText: () => string) {
  const [states, setStates] = useState<Partial<Record<ReadinessDimensionKey, InsightState>>>({});

  const request = useCallback(
    async (dimension: ReadinessDimension) => {
      setStates((current) => ({ ...current, [dimension.key]: { status: 'loading' } }));
      try {
        const insight = await contentWritingApi.insights(clientId, contentId, {
          dimension: dimension.key,
          draftText: readDraftText(),
          gaps: dimension.findings.filter((finding) => !finding.passed).map((finding) => finding.text),
        });
        setStates((current) => ({ ...current, [dimension.key]: { status: 'ready', insight } }));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'The AI couldn’t review this just now. Please try again.';
        setStates((current) => ({ ...current, [dimension.key]: { status: 'failed', message } }));
      }
    },
    [clientId, contentId, readDraftText],
  );

  return { states, request };
}
