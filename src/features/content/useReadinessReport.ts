'use client';

import { useMemo } from 'react';
import { ContentReadinessAnalyzer, type ReadinessReport } from '@/domain/content/ContentReadinessAnalyzer';
import type { ContentItem } from '@/domain/content/contentItem';
import { parseDraftDocument } from '@/lib/content/parseDraftDocument';

/** The live readiness report for a draft; null until there is something written. */
export function useReadinessReport(item: Pick<ContentItem, 'targetKeyword' | 'targetWordCount'>, html: string | null): ReadinessReport | null {
  const { targetKeyword, targetWordCount } = item;
  return useMemo(() => {
    if (!html || typeof DOMParser === 'undefined') return null;
    return new ContentReadinessAnalyzer(targetKeyword, targetWordCount).analyze(parseDraftDocument(html));
  }, [html, targetKeyword, targetWordCount]);
}
