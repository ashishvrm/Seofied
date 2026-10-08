'use client';

import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, StatusDot, Text, useToast } from '@/components/ui';
import { useIntegrationMutations, useIntegrationsQuery } from '@/data/hooks/useIntegrationQueries';
import { INTEGRATION_CATALOG, INTEGRATION_CATEGORIES, integrationDefinition } from '@/domain/integrations/integrationCatalog';
import { ConnectIntegrationDialog } from '../../integrations/ConnectIntegrationDialog';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

/** Every tool Seofied connects to, grouped by kind. Connections are shared by the workspace; admins manage them. */
export function IntegrationsTab() {
  const { session, permissions } = useWorkspace();
  const { workspaceId } = session.membership;
  const { showToast } = useToast();
  const connections = useIntegrationsQuery(workspaceId).data ?? [];
  const { disconnect } = useIntegrationMutations(workspaceId);
  const [connectingKey, setConnectingKey] = useState<string | null>(null);
  const [disconnectingKey, setDisconnectingKey] = useState<string | null>(null);

  const confirmDisconnect = () => {
    if (!disconnectingKey) return;
    const { name } = integrationDefinition(disconnectingKey);
    disconnect.mutate(disconnectingKey, {
      onSuccess: () => showToast(`${name} disconnected.`),
      onError: () => showToast(`We couldn’t disconnect ${name}.`),
      onSettled: () => setDisconnectingKey(null),
    });
  };

  return (
    <>
      {INTEGRATION_CATEGORIES.map((category) => (
        <Card key={category}>
          <CardHeader title={category} />
          <ul className={styles.list}>
            {INTEGRATION_CATALOG.filter((integration) => integration.category === category).map((integration) => {
              const connection = connections.find((candidate) => candidate.providerKey === integration.key && candidate.isConnected);
              return (
                <li key={integration.key} className={styles.row}>
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>
                      <StatusDot color={connection ? 'success' : 'border-strong'} size="sm" />
                      {integration.name}
                    </span>
                    <Text variant="meta">{connection ? connection.statusDetail || 'Connected' : integration.description}</Text>
                  </span>
                  {permissions.canManageWorkspace ? (
                    connection ? (
                      <Button size="sm" variant="ghost" onClick={() => setDisconnectingKey(integration.key)}>
                        Disconnect
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => setConnectingKey(integration.key)}>
                        Connect
                      </Button>
                    )
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      {permissions.canManageWorkspace ? null : <Text tone="muted">Ask a workspace admin to connect or disconnect tools.</Text>}
      <ConnectIntegrationDialog providerKey={connectingKey} onClose={() => setConnectingKey(null)} />
      <ConfirmDialog
        isOpen={disconnectingKey !== null}
        title={`Disconnect ${disconnectingKey ? integrationDefinition(disconnectingKey).name : ''}?`}
        description="Syncing stops for every client. Data already synced stays."
        confirmLabel="Disconnect"
        tone="danger"
        isBusy={disconnect.isPending}
        onConfirm={confirmDisconnect}
        onCancel={() => setDisconnectingKey(null)}
      />
    </>
  );
}
