'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { ButtonLink, Card, LoadingState, Stack, Text } from '@/components/ui';
import type { ClientSummary } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import { useShell } from '../shell/ShellProvider';
import { useWorkspace } from './WorkspaceProvider';

const ActiveClientContext = createContext<ClientSummary | null>(null);

/** The client project the current URL points at (/clients/[clientId]/…). */
export function ActiveClientProvider({ clientId, children }: { clientId: string; children: ReactNode }) {
  const { clients, isLoadingClients } = useWorkspace();
  const { rememberClient } = useShell();
  const client = clients.find((candidate) => candidate.id === clientId) ?? null;

  useEffect(() => {
    if (client) rememberClient(client.id);
  }, [client, rememberClient]);

  if (isLoadingClients) return <LoadingState message="Loading this client…" />;
  if (!client) {
    return (
      <Card padding="hero">
        <Stack gap="lg">
          <Text variant="lead">This client doesn’t exist, or it hasn’t been shared with you.</Text>
          <div>
            <ButtonLink href={routes.portfolio()} variant="primary">
              Back to all clients
            </ButtonLink>
          </div>
        </Stack>
      </Card>
    );
  }
  return <ActiveClientContext.Provider value={client}>{children}</ActiveClientContext.Provider>;
}

/** The current client; only valid inside a /clients/[clientId] page. */
export function useActiveClient(): ClientSummary {
  const client = useContext(ActiveClientContext);
  if (!client) throw new Error('useActiveClient must be used inside a client page.');
  return client;
}

/** The current client, or null on workspace pages (portfolio, settings). */
export function useOptionalActiveClient(): ClientSummary | null {
  return useContext(ActiveClientContext);
}
