'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewReport, Report, ReportSchedule, ReportScheduleInput, ReportSettings, ReportShare } from '@/domain/reports/report';
import type { ReportData } from '@/domain/reports/reportData';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

const reportsRoot = (clientId: string) => [...queryKeys.client(clientId), 'reports'] as const;
export const reportsKey = (clientId: string) => [...reportsRoot(clientId), 'list'] as const;
export const reportSharesKey = (clientId: string) => [...reportsRoot(clientId), 'shares'] as const;
export const reportScheduleKey = (clientId: string) => [...reportsRoot(clientId), 'schedule'] as const;
export const reportDeliveriesKey = (clientId: string) => [...reportsRoot(clientId), 'deliveries'] as const;

export function useReportsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: reportsKey(clientId), queryFn: () => repositories.reports.list(clientId) });
}

export function useReportSharesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: reportSharesKey(clientId), queryFn: () => repositories.reports.listShares(clientId) });
}

export function useReportScheduleQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: reportScheduleKey(clientId), queryFn: () => repositories.reports.loadSchedule(clientId) });
}

/** The latest scheduled emails; refreshed every minute while shown, as the worker sends them. */
export function useReportDeliveriesQuery(clientId: string, isEnabled = true) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: reportDeliveriesKey(clientId),
    queryFn: () => repositories.reports.loadDeliveries(clientId),
    enabled: isEnabled,
    refetchInterval: 60_000,
  });
}

/** Creating, editing, summarising, approving and sharing reports. */
export function useReportMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const replaceReport = (saved: Report) =>
    queryClient.setQueryData<Report[]>(reportsKey(clientId), (reports = []) =>
      reports.some((report) => report.id === saved.id) ? reports.map((report) => (report.id === saved.id ? saved : report)) : [saved, ...reports],
    );

  const create = useMutation({
    mutationKey: ['reports', 'create'],
    mutationFn: (report: NewReport) => repositories.reports.create(clientId, report),
    onSuccess: replaceReport,
  });

  const updateSettings = useMutation({
    mutationKey: ['reports', 'updateSettings'],
    mutationFn: ({ reportId, settings }: { reportId: string; settings: ReportSettings }) => repositories.reports.updateSettings(reportId, settings),
    onSuccess: replaceReport,
  });

  const saveNarrative = useMutation({
    mutationKey: ['reports', 'saveNarrative'],
    mutationFn: ({ reportId, narrative, nextSteps }: { reportId: string; narrative: string; nextSteps: readonly string[] }) =>
      repositories.reports.saveNarrative(reportId, narrative, nextSteps),
    onSuccess: replaceReport,
  });

  const approve = useMutation({
    mutationKey: ['reports', 'approve'],
    mutationFn: ({ reportId, snapshot, approverId }: { reportId: string; snapshot: ReportData; approverId: string }) =>
      repositories.reports.approve(reportId, snapshot, approverId),
    onSuccess: replaceReport,
  });

  const remove = useOptimisticListMutation<Report, string>({
    queryKey: reportsKey(clientId),
    mutationKey: ['reports', 'remove'],
    mutationFn: (reportId) => repositories.reports.remove(reportId),
    applyOptimistically: (reports, reportId) => reports.filter((report) => report.id !== reportId),
  });

  const createShare = useMutation({
    mutationKey: ['reports', 'createShare'],
    mutationFn: (share: { reportId: string; tokenHash: string; tokenHint: string; password: string | null; expiresAt: string | null }) =>
      repositories.reports.createShare(share),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportSharesKey(clientId) }),
  });

  const revokeShare = useOptimisticListMutation<ReportShare, string>({
    queryKey: reportSharesKey(clientId),
    mutationKey: ['reports', 'revokeShare'],
    mutationFn: (shareId) => repositories.reports.revokeShare(shareId),
    applyOptimistically: (shares, shareId) => shares.map((share) => (share.id === shareId ? { ...share, revokedAt: new Date().toISOString() } : share)),
  });

  const saveSchedule = useMutation({
    mutationKey: ['reports', 'saveSchedule'],
    mutationFn: (schedule: ReportScheduleInput) => repositories.reports.saveSchedule(clientId, schedule),
    onSuccess: (saved: ReportSchedule) => queryClient.setQueryData(reportScheduleKey(clientId), saved),
  });

  return { create, updateSettings, saveNarrative, approve, remove, createShare, revokeShare, saveSchedule };
}
