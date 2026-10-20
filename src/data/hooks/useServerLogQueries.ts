'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import type { LogAnalysis } from '@/domain/serverLogs/logSummary';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

/** While an analysis waits or runs, the list polls this often. */
const PENDING_POLL_MS = 4_000;

const serverLogKeys = {
  analyses: (clientId: string) => [...queryKeys.client(clientId), 'serverLogs'] as const,
};

const isPending = (analysis: LogAnalysis) => analysis.status === 'queued' || analysis.status === 'running';

/** The client's recent log analyses, polling while one is in progress. */
export function useLogAnalysesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: serverLogKeys.analyses(clientId),
    queryFn: () => repositories.serverLogs.analyses(clientId),
    refetchInterval: (query) => (query.state.data?.some(isPending) ? PENDING_POLL_MS : false),
  });
}

export function useServerLogMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: serverLogKeys.analyses(clientId) });

  const upload = useMutation({
    mutationKey: ['serverLogs', 'upload'],
    mutationFn: (file: File) => repositories.serverLogs.upload(clientId, file),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationKey: ['serverLogs', 'remove'],
    mutationFn: (analysis: LogAnalysis) => repositories.serverLogs.remove(analysis),
    onSettled: refresh,
  });

  return { upload, remove };
}

/**
 * Raw logs hold visitors' IP addresses, and only the summary is needed once the worker has read
 * them: when an editor views finished analyses, their files are deleted.
 */
export function useFinishedLogFileCleanup(clientId: string, analyses: readonly LogAnalysis[] | undefined, canEdit: boolean) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const attempted = useRef(new Set<string>());

  useEffect(() => {
    if (!canEdit || !analyses) return;
    const due = analyses.filter((analysis) => !analysis.fileRemoved && !isPending(analysis) && !attempted.current.has(analysis.id));
    if (!due.length) return;
    for (const analysis of due) attempted.current.add(analysis.id);
    repositories.serverLogs
      .removeFinishedFiles(due)
      .then(() => queryClient.invalidateQueries({ queryKey: serverLogKeys.analyses(clientId) }))
      .catch((error: unknown) => clientLogger.warn('Removing analysed server log files failed', { error: String(error) }));
  }, [analyses, canEdit, clientId, queryClient, repositories]);
}
