'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import type { SelfServePlan, WorkspaceBilling } from '@/domain/workspace/billing';
import { apiClient } from '@/lib/http/ApiClient';
import { queryKeys } from '../queryKeys';

const billingKey = (workspaceId: string) => [...queryKeys.workspace(workspaceId), 'billing'] as const;

/** The subscription and seats (admins only; the server checks). */
export function useWorkspaceBillingQuery(workspaceId: string, isAdmin: boolean) {
  return useQuery({
    queryKey: billingKey(workspaceId),
    queryFn: () => apiClient.get<WorkspaceBilling>(`/api/workspaces/${workspaceId}/billing`),
    enabled: isAdmin,
  });
}

/** Checkout and the Customer Portal both answer with a Stripe page to open. */
export function useBillingMutations(workspaceId: string) {
  const checkout = useMutation({
    mutationKey: ['billing', 'checkout'],
    mutationFn: (choice: { plan: SelfServePlan; extraSeats: number }) =>
      apiClient.post<{ url: string }>(`/api/workspaces/${workspaceId}/billing/checkout`, choice),
  });
  const portal = useMutation({
    mutationKey: ['billing', 'portal'],
    mutationFn: () => apiClient.post<{ url: string }>(`/api/workspaces/${workspaceId}/billing/portal`, {}),
  });
  return { checkout, portal };
}
