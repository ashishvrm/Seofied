'use client';

import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { Button, LoadingState, Stack, Text } from '@/components/ui';
import { useRepositories } from '@/data/DataProvider';
import { useClientsQuery, useSessionQuery } from '@/data/hooks/useSessionQueries';
import type { ClientSummary } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import type { WorkspaceSession } from '@/domain/workspace/session';
import { RolePermissions } from '@/domain/workspace/workspaceRole';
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
  const repositories = useRepositories();
  const sessionQuery = useSessionQuery();
  const session = sessionQuery.data;
  const clientsQuery = useClientsQuery(session?.membership.workspaceId);

  useEffect(() => {
    if (sessionQuery.isSuccess && !session) router.replace(`${routes.signIn()}?error=no_workspace`);
  }, [router, session, sessionQuery.isSuccess]);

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
