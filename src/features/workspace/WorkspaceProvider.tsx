'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Button, LoadingState, Stack, Text } from '@/components/ui';
import { useRepositories } from '@/data/DataProvider';
import { useClientsQuery, useSessionQuery } from '@/data/hooks/useSessionQueries';
import type { ClientSummary } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import type { WorkspaceSession } from '@/domain/workspace/session';
import { RolePermissions } from '@/domain/workspace/workspaceRole';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import styles from './WorkspaceProvider.module.scss';

type WorkspaceContextValue = {
  session: WorkspaceSession;
  permissions: RolePermissions;
  clients: ClientSummary[];
  isLoadingClients: boolean;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/** Loads the signed-in person and their workspace once, for every screen inside it. */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const repositories = useRepositories();
  const sessionQuery = useSessionQuery();
  const lookup = sessionQuery.data;
  const session = lookup?.kind === 'ready' ? lookup.session : undefined;
  const clientsQuery = useClientsQuery(session?.membership.workspaceId);

  // Sending someone away is disruptive, so "no workspace" must be seen twice in a row before acting
  // (a single empty answer can come from a request that briefly lacked the session token).
  const hasRecheckedMissingWorkspace = useRef(false);
  const { isFetching: isFetchingSession, refetch: refetchSession } = sessionQuery;
  useEffect(() => {
    // Only act on a fresh answer: a cached one may predate a sign-in that just happened.
    if (!lookup || isFetchingSession || lookup.kind === 'ready') return;
    if (lookup.kind === 'no_workspace' && !hasRecheckedMissingWorkspace.current) {
      hasRecheckedMissingWorkspace.current = true;
      void refetchSession();
      return;
    }
    clientLogger.warn('Leaving the workspace for sign-in', { reason: lookup.kind, path: window.location.pathname });
    queryClient.clear();
    router.replace(lookup.kind === 'no_workspace' ? `${routes.signIn()}?error=no_workspace` : routes.signIn());
  }, [isFetchingSession, lookup, queryClient, refetchSession, router]);

  useEffect(() => {
    // An expired or revoked session (or signing out in another tab) returns the person to sign-in.
    const { data } = getBrowserSupabase().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') void refetchSession();
    });
    return () => data.subscription.unsubscribe();
  }, [refetchSession]);

  useEffect(() => {
    if (session) void repositories.session.recordActivity(session.user.userId).catch(() => undefined);
  }, [repositories, session]);

  const value = useMemo<WorkspaceContextValue | null>(
    () =>
      session
        ? { session, permissions: new RolePermissions(session.membership.role), clients: clientsQuery.data ?? [], isLoadingClients: clientsQuery.isPending }
        : null,
    [clientsQuery.data, clientsQuery.isPending, session],
  );

  if (sessionQuery.isError) {
    return (
      <Stack className={styles.failure} gap="lg">
        <Text variant="lead">We couldn’t load your workspace.</Text>
        <Button variant="primary" onClick={() => void sessionQuery.refetch()}>
          Try again
        </Button>
      </Stack>
    );
  }
  if (!value) return <LoadingState fullScreen message="Loading your workspace…" />;
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used inside <WorkspaceProvider>.');
  return context;
}
