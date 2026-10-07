'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { routes } from '@/domain/navigation/routes';

/**
 * Finishes any sign-in (password, second factor, invite): drops everything cached for whoever was
 * signed in before — including a stale "signed out" session — then opens the workspace.
 */
export function useEnterWorkspace() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useCallback(() => {
    queryClient.clear();
    router.replace(routes.portfolio());
    router.refresh();
  }, [queryClient, router]);
}
