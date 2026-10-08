'use client';

import { useToast } from '@/components/ui';
import { useReportMutations } from '@/data/hooks/useReportQueries';
import type { NewReport, Report, ReportSchedule, ReportSettings } from '@/domain/reports/report';
import type { ReportData } from '@/domain/reports/reportData';
import type { ReportSummary } from '@/domain/reports/reportSummary';
import { ApiRequestError, apiClient } from '@/lib/http/ApiClient';
import { createShareToken } from '@/lib/security/shareToken';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';

type Callbacks<TResult = void> = { onDone?: (result: TResult) => void };

/** Every change on the Reports screen, each confirmed with a toast. */
export function useReportActions() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const mutations = useReportMutations(client.id);
  const failed = () => showToast('That didn’t save. Please try again.');

  const createReport = (report: NewReport, callbacks?: Callbacks<Report>) =>
    mutations.create.mutate(report, {
      onSuccess: (created) => {
        showToast(`“${created.title}” created. Pick its widgets, then write the summary.`);
        callbacks?.onDone?.(created);
      },
      onError: failed,
    });

  const saveSettings = (report: Report, settings: ReportSettings) =>
    mutations.updateSettings.mutate(
      { reportId: report.id, settings },
      {
        onSuccess: () => showToast(report.snapshot ? 'Saved. The report is back in draft — approve it again to update shared links.' : 'Report saved.'),
        onError: failed,
      },
    );

  const writeSummary = async (report: Report, data: ReportData): Promise<void> => {
    try {
      const summary = await apiClient.post<ReportSummary>(`/api/clients/${client.id}/reports/${report.id}/summary`, { style: report.writingStyle, data });
      mutations.saveNarrative.mutate({ reportId: report.id, narrative: summary.summary, nextSteps: summary.nextSteps });
      showToast('Summary written from this period’s numbers. Read it before approving.');
    } catch (error) {
      showToast(error instanceof ApiRequestError ? error.message : 'The summary didn’t finish. Please try again.');
    }
  };

  const approve = (report: Report, snapshot: ReportData) =>
    mutations.approve.mutate(
      { reportId: report.id, snapshot, approverId: session.user.userId },
      { onSuccess: () => showToast('Approved. Share links show exactly this version.'), onError: failed },
    );

  const removeReport = (report: Report) => mutations.remove.mutate(report.id, { onSuccess: () => showToast(`“${report.title}” deleted.`), onError: failed });

  /** Creates a share link and returns its URL, which is shown once: only the token's hash is stored. */
  const createShareLink = async (report: Report, options: { password: string | null; expiresInDays: number | null }): Promise<string | null> => {
    try {
      const { token, hash, hint } = await createShareToken();
      const expiresAt = options.expiresInDays ? new Date(Date.now() + options.expiresInDays * 86_400_000).toISOString() : null;
      await mutations.createShare.mutateAsync({ reportId: report.id, tokenHash: hash, tokenHint: hint, password: options.password, expiresAt });
      return `${window.location.origin}/r/${token}`;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'We couldn’t create the link. Please try again.');
      return null;
    }
  };

  const revokeShareLink = (shareId: string) =>
    mutations.revokeShare.mutate(shareId, { onSuccess: () => showToast('Link turned off. Anyone using it now sees “no longer available”.'), onError: failed });

  const saveSchedule = (schedule: Omit<ReportSchedule, 'id'> & { id: string | null }, callbacks?: Callbacks) =>
    mutations.saveSchedule.mutate(schedule, {
      onSuccess: () => {
        showToast('Delivery schedule saved.');
        callbacks?.onDone?.();
      },
      onError: failed,
    });

  return {
    createReport,
    saveSettings,
    writeSummary,
    approve,
    removeReport,
    createShareLink,
    revokeShareLink,
    saveSchedule,
    isSaving: {
      create: mutations.create.isPending,
      settings: mutations.updateSettings.isPending,
      approve: mutations.approve.isPending,
      share: mutations.createShare.isPending,
      schedule: mutations.saveSchedule.isPending,
    },
  };
}

export type ReportActions = ReturnType<typeof useReportActions>;
