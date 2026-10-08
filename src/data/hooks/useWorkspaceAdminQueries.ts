'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AiJob, AiProviderKey } from '@/domain/ai/aiProviders';
import type { ClientScope, WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { apiClient } from '@/lib/http/ApiClient';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { teamKey } from './useTeamQueries';

const AUDIT_PAGE_SIZE = 25;

const adminKey = (workspaceId: string, part: string) => [...queryKeys.workspace(workspaceId), 'admin', part] as const;

export function useWorkspaceUsageQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: adminKey(workspaceId, 'usage'), queryFn: () => repositories.workspaceAdmin.usage(workspaceId) });
}

export function useApiKeysQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: adminKey(workspaceId, 'apiKeys'), queryFn: () => repositories.workspaceAdmin.listApiKeys(workspaceId) });
}

export function useAiProvidersQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: adminKey(workspaceId, 'aiProviders'),
    queryFn: async () => {
      const [settings, routing] = await Promise.all([
        repositories.workspaceAdmin.listAiProviderSettings(workspaceId),
        repositories.workspaceAdmin.listAiRouting(workspaceId),
      ]);
      return { settings, routing };
    },
  });
}

export function useAuditEventsQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useInfiniteQuery({
    queryKey: adminKey(workspaceId, 'audit'),
    queryFn: ({ pageParam }) => repositories.workspaceAdmin.listAuditEvents(workspaceId, AUDIT_PAGE_SIZE, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.length === AUDIT_PAGE_SIZE ? lastPage[lastPage.length - 1].occurredAt : undefined),
  });
}

export type WorkspaceInvitationInput = { email: string; fullName?: string; role: WorkspaceRole; clientScope: ClientScope; clientIds: string[] };

/** Every admin change refreshes what it touched and the audit trail the database wrote for it. */
export function useWorkspaceAdminMutations(workspaceId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refresh =
    (...parts: string[]) =>
    () =>
      Promise.all([...parts, 'audit'].map((part) => queryClient.invalidateQueries({ queryKey: adminKey(workspaceId, part) })));
  const refreshTeam = () => Promise.all([queryClient.invalidateQueries({ queryKey: teamKey(workspaceId) }), refresh('usage')()]);
  const base = `/api/workspaces/${workspaceId}`;

  return {
    rename: useMutation({
      mutationKey: ['workspaceAdmin', 'rename'],
      mutationFn: (name: string) => repositories.workspaceAdmin.rename(workspaceId, name),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.session() }),
      onSettled: refresh(),
    }),
    invite: useMutation({
      mutationKey: ['workspaceAdmin', 'invite'],
      mutationFn: (invitation: WorkspaceInvitationInput) => apiClient.post<{ emailSent: boolean }>(`${base}/invitations`, invitation),
      onSettled: refreshTeam,
    }),
    resendInvitation: useMutation({
      mutationKey: ['workspaceAdmin', 'resendInvitation'],
      mutationFn: (teamMemberId: string) => apiClient.post<{ emailSent: boolean }>(`${base}/invitations/${teamMemberId}/resend`, {}),
    }),
    createApiKey: useMutation({
      mutationKey: ['workspaceAdmin', 'createApiKey'],
      mutationFn: (input: { name: string; environment: 'live' | 'test' }) => apiClient.post<{ id: string; key: string }>(`${base}/api-keys`, input),
      onSettled: refresh('apiKeys'),
    }),
    revokeApiKey: useMutation({
      mutationKey: ['workspaceAdmin', 'revokeApiKey'],
      mutationFn: (apiKeyId: string) => repositories.workspaceAdmin.revokeApiKey(apiKeyId),
      onSettled: refresh('apiKeys'),
    }),
    saveAiProvider: useMutation({
      mutationKey: ['workspaceAdmin', 'saveAiProvider'],
      mutationFn: ({ provider, ...change }: { provider: AiProviderKey; apiKey?: string | null; enabled?: boolean; model?: string }) =>
        apiClient.put<{ saved: boolean }>(`${base}/ai-providers/${provider}`, change),
      onSettled: refresh('aiProviders'),
    }),
    testAiProvider: useMutation({
      mutationKey: ['workspaceAdmin', 'testAiProvider'],
      mutationFn: ({ provider, ...candidate }: { provider: AiProviderKey; apiKey?: string; model?: string }) =>
        apiClient.post<{ model: string; durationMs: number }>(`${base}/ai-providers/${provider}/test`, candidate),
    }),
    routeJob: useMutation({
      mutationKey: ['workspaceAdmin', 'routeJob'],
      mutationFn: ({ job, provider }: { job: AiJob; provider: AiProviderKey }) => repositories.workspaceAdmin.routeJob(workspaceId, job, provider),
      onSettled: refresh('aiProviders'),
    }),
  };
}
