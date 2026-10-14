'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SiteAuditSettings } from '@/domain/siteAudit/auditSettings';
import type { AuditPageQuery, SiteAudit } from '@/domain/siteAudit/siteAudit';
import type { NewTask } from '@/domain/tasks/task';
import { apiClient } from '@/lib/http/ApiClient';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { tasksKey } from './useTaskQueries';

/** While a crawl runs, the screen polls for progress this often. */
const RUNNING_POLL_MS = 3_000;

const siteAuditKeys = {
  all: (clientId: string) => [...queryKeys.client(clientId), 'siteAudit'] as const,
  settings: (clientId: string) => [...siteAuditKeys.all(clientId), 'settings'] as const,
  audits: (clientId: string) => [...siteAuditKeys.all(clientId), 'audits'] as const,
  checks: (clientId: string, auditId: string) => [...siteAuditKeys.all(clientId), 'checks', auditId] as const,
  findings: (clientId: string, auditId: string, checkKey: string) => [...siteAuditKeys.all(clientId), 'findings', auditId, checkKey] as const,
  pages: (clientId: string, auditId: string, query: AuditPageQuery) => [...siteAuditKeys.all(clientId), 'pages', auditId, query] as const,
  pageSpeed: (clientId: string, auditId: string) => [...siteAuditKeys.all(clientId), 'pageSpeed', auditId] as const,
  crawlStats: (clientId: string, auditId: string) => [...siteAuditKeys.all(clientId), 'crawlStats', auditId] as const,
};

export function useSiteAuditSettingsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: siteAuditKeys.settings(clientId), queryFn: () => repositories.siteAudits.settings(clientId) });
}

/** Every recent audit, polling while one is running so progress and results appear on their own. */
export function useSiteAuditsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: siteAuditKeys.audits(clientId),
    queryFn: () => repositories.siteAudits.audits(clientId),
    refetchInterval: (query) => (query.state.data?.some((audit: SiteAudit) => audit.status === 'running') ? RUNNING_POLL_MS : false),
  });
}

export function useAuditChecksQuery(clientId: string, auditId: string | null) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: siteAuditKeys.checks(clientId, auditId ?? 'none'),
    queryFn: () => (auditId ? repositories.siteAudits.checks(auditId) : Promise.resolve([])),
    enabled: auditId !== null,
    staleTime: Infinity,
  });
}

export function useAuditFindingsQuery(clientId: string, auditId: string, checkKey: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: siteAuditKeys.findings(clientId, auditId, checkKey),
    queryFn: () => repositories.siteAudits.findings(auditId, checkKey),
    staleTime: Infinity,
  });
}

export function useAuditPagesQuery(clientId: string, auditId: string, query: AuditPageQuery) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: siteAuditKeys.pages(clientId, auditId, query),
    queryFn: () => repositories.siteAudits.pages(auditId, query),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
}

export function usePageSpeedQuery(clientId: string, auditId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: siteAuditKeys.pageSpeed(clientId, auditId), queryFn: () => repositories.siteAudits.pageSpeed(auditId), staleTime: Infinity });
}

/** Every crawled page's status, depth, speed, length and links (a finished audit never changes). */
export function useCrawlStatsQuery(clientId: string, auditId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: siteAuditKeys.crawlStats(clientId, auditId), queryFn: () => repositories.siteAudits.crawlStats(auditId), staleTime: Infinity });
}

/** Saving settings, running and stopping audits, and handing a check to the developers as a task. */
export function useSiteAuditMutations(clientId: string, userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refreshAudits = () => queryClient.invalidateQueries({ queryKey: siteAuditKeys.audits(clientId) });

  const saveSettings = useMutation({
    mutationKey: ['siteAudit', 'saveSettings'],
    mutationFn: ({ settings, isNew }: { settings: SiteAuditSettings; isNew: boolean }) => repositories.siteAudits.saveSettings(clientId, settings, isNew),
    onSettled: () => queryClient.invalidateQueries({ queryKey: siteAuditKeys.settings(clientId) }),
  });

  const startAudit = useMutation({
    mutationKey: ['siteAudit', 'start'],
    mutationFn: () => apiClient.post<{ auditId: string }>(`/api/clients/${clientId}/site-audits`, {}),
    onSettled: refreshAudits,
  });

  const cancelAudit = useMutation({
    mutationKey: ['siteAudit', 'cancel'],
    mutationFn: (auditId: string) => apiClient.post<{ cancelled: boolean }>(`/api/clients/${clientId}/site-audits/${auditId}/cancel`, {}),
    onSettled: refreshAudits,
  });

  const sendToDevelopers = useMutation({
    mutationKey: ['siteAudit', 'sendToDevelopers'],
    mutationFn: (task: NewTask) => repositories.tasks.create(clientId, task, userId),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKey(clientId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.clientWorkload(clientId) }),
      ]),
  });

  return { saveSettings, startAudit, cancelAudit, sendToDevelopers };
}
