'use client';

import { useTasksQuery } from '@/data/hooks/useTaskQueries';
import type { PaidKeyword } from '@/domain/datasets/adDatasets';
import type { PaidKeywordAdvice } from '@/domain/ads/PaidKeywordAdvice';
import { downloadTextFile } from '@/lib/browser/downloadFile';
import { CsvDocument } from '@/lib/csv/CsvDocument';
import type { NewTask } from '@/domain/tasks/task';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkActions } from '../workspace/useWorkActions';

const TASK_FOR_ADVICE: Record<PaidKeywordAdvice['kind'], (keyword: PaidKeyword) => Pick<NewTask, 'title' | 'priority'>> = {
  'defend-brand': (keyword) => ({ title: `Protect the brand: review bids on “${keyword.keyword}”`, priority: 'high' }),
  'test-pausing': (keyword) => ({ title: `Test pausing ads on “${keyword.keyword}” (organic #${keyword.organicPosition})`, priority: 'medium' }),
  'worth-bidding': (keyword) => ({ title: `Start bidding on “${keyword.keyword}” while the page ranks up`, priority: 'medium' }),
};

/** Turning paid search advice into tasks, and exporting the keyword list. */
export function useAdActions() {
  const client = useActiveClient();
  const { addTask, isSaving } = useWorkActions();
  const openTaskTitles = new Set((useTasksQuery(client.id).data ?? []).filter((task) => !task.completedAt).map((task) => task.title));

  const taskFor = (keyword: PaidKeyword, advice: PaidKeywordAdvice) => TASK_FOR_ADVICE[advice.kind](keyword);
  const planAdvice = (keyword: PaidKeyword, advice: PaidKeywordAdvice) => addTask({ ...taskFor(keyword, advice), area: 'ads' });
  /** Whether the advice is already on the task list, so it isn't added twice. */
  const isPlanned = (keyword: PaidKeyword, advice: PaidKeywordAdvice) => openTaskTitles.has(taskFor(keyword, advice).title);

  const exportKeywords = (keywords: readonly PaidKeyword[], adviceFor: (keyword: PaidKeyword) => PaidKeywordAdvice | null) => {
    const csv = CsvDocument.fromRecords(
      ['Keyword', 'Cost per click (USD)', 'Monthly searches', 'Competitors bidding', 'You advertise', 'Your free position', 'Suggestion'],
      keywords.map((keyword) => [
        keyword.keyword,
        keyword.costPerClick.toFixed(2),
        keyword.monthlySearches,
        keyword.competitorAdvertisers.join(' '),
        keyword.clientAdvertises ? 'Yes' : 'No',
        keyword.organicPosition ?? 'Not in top 100',
        adviceFor(keyword)?.summary ?? '',
      ]),
    );
    downloadTextFile(`${client.name} paid keywords.csv`, csv.toString());
  };

  return { planAdvice, isPlanned, exportKeywords, isSaving };
}
