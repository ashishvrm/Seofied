'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Badge, Button, Card, CardHeader, Checkbox, ConfirmDialog, NoticeBanner, StatusDot, Text, useToast } from '@/components/ui';
import { useGoogleConnectionMutations, useGoogleConnectionsQuery } from '@/data/hooks/useGoogleQueries';
import {
  connectionCovers,
  GOOGLE_PRODUCT_DEFINITIONS,
  GOOGLE_PRODUCTS,
  googleProductForIntegration,
  type GoogleConnection,
  type GoogleProduct,
} from '@/domain/integrations/googleProducts';
import { INTEGRATION_CATALOG, INTEGRATION_CATEGORIES } from '@/domain/integrations/integrationCatalog';
import { formatShortDate } from '@/lib/format/formatters';
import { googleConnectUrl } from '../../integrations/useGoogleStatus';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

const OUTCOME_MESSAGES: Record<string, { tone: 'info' | 'warning'; text: string }> = {
  connected: { tone: 'info', text: 'Google connected. Link each client’s property from its Dashboard (Data sources) to start syncing.' },
  denied: { tone: 'warning', text: 'Google access wasn’t granted. Nothing was changed.' },
  expired: { tone: 'warning', text: 'The Google sign-in took too long or was started in another browser. Please try again.' },
  failed: { tone: 'warning', text: 'Connecting Google failed.' },
  not_configured: {
    tone: 'warning',
    text: 'Google sign-in isn’t set up on this server yet: add GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET (see README → Google integrations).',
  },
};

/** The workspace's Google account (real sign-in) and the other tools, grouped by kind. Admins manage connections. */
export function IntegrationsTab() {
  const { session, permissions } = useWorkspace();
  const { workspaceId } = session.membership;
  const connections = useGoogleConnectionsQuery(workspaceId).data ?? [];
  const searchParams = useSearchParams();
  const outcome = OUTCOME_MESSAGES[searchParams.get('google') ?? ''];
  const outcomeDetail = searchParams.get('googleDetail');

  return (
    <>
      {outcome ? (
        <NoticeBanner tone={outcome.tone}>
          {outcome.text}
          {outcomeDetail && searchParams.get('google') !== 'connected' ? ` ${outcomeDetail}` : ''}
        </NoticeBanner>
      ) : null}
      <GoogleAccountCard workspaceId={workspaceId} connections={connections} canManage={permissions.canManageWorkspace} />
      {INTEGRATION_CATEGORIES.map((category) => (
        <Card key={category}>
          <CardHeader title={category} />
          <ul className={styles.list}>
            {INTEGRATION_CATALOG.filter((integration) => integration.category === category).map((integration) => {
              const product = googleProductForIntegration(integration.key);
              const connection = product ? connections.find((candidate) => connectionCovers(candidate, product)) : undefined;
              return (
                <li key={integration.key} className={styles.row}>
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>
                      <StatusDot color={connection ? 'success' : 'border-strong'} size="sm" />
                      {integration.name}
                    </span>
                    <Text variant="meta">{integrationDetail(integration.description, product, connection)}</Text>
                  </span>
                  {product ? null : <Badge color="muted">Coming soon</Badge>}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      {permissions.canManageWorkspace ? null : <Text tone="muted">Ask a workspace admin to connect or disconnect tools.</Text>}
    </>
  );
}

function integrationDetail(description: string, product: GoogleProduct | null, connection: GoogleConnection | undefined): string {
  if (!product) return description;
  if (!connection) return `${description} · connect with Google above`;
  return [`Connected as ${connection.email}`, GOOGLE_PRODUCT_DEFINITIONS[product].pendingNote].filter(Boolean).join(' · ');
}

function GoogleAccountCard({ workspaceId, connections, canManage }: { workspaceId: string; connections: readonly GoogleConnection[]; canManage: boolean }) {
  const [products, setProducts] = useState<ReadonlySet<GoogleProduct>>(new Set(['ga4', 'search_console']));
  const [disconnecting, setDisconnecting] = useState<GoogleConnection | null>(null);
  const { disconnect } = useGoogleConnectionMutations(workspaceId);
  const { showToast } = useToast();

  const toggle = (product: GoogleProduct, isOn: boolean) =>
    setProducts((current) => {
      const next = new Set(current);
      if (isOn) next.add(product);
      else next.delete(product);
      return next;
    });

  return (
    <Card>
      <CardHeader title="Google" description="One Google sign-in covers every client. Seofied asks for read-only access and stores the token encrypted." />
      {connections.length ? (
        <ul className={styles.list}>
          {connections.map((connection) => (
            <li key={connection.id} className={styles.row}>
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>
                  <StatusDot color={connection.status === 'active' ? 'success' : 'danger'} size="sm" />
                  {connection.email}
                </span>
                <Text variant="meta">
                  {connection.status === 'error'
                    ? connection.lastError || 'Google stopped accepting this connection. Reconnect it.'
                    : `${GOOGLE_PRODUCTS.filter((product) => connectionCovers(connection, product))
                        .map((product) => GOOGLE_PRODUCT_DEFINITIONS[product].label)
                        .join(', ')} · since ${formatShortDate(connection.connectedAt.slice(0, 10))}`}
                </Text>
              </span>
              {canManage ? (
                <Button size="sm" variant="ghost" onClick={() => setDisconnecting(connection)}>
                  Disconnect
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <Text variant="caption">No Google account connected yet.</Text>
      )}
      {canManage ? (
        <div className={styles.googleConnect}>
          <div className={styles.googleProducts} role="group" aria-label="Google products to connect">
            {GOOGLE_PRODUCTS.map((product) => (
              <label key={product} className={styles.googleProduct}>
                <Checkbox checked={products.has(product)} onChange={(isOn) => toggle(product, isOn)} label={GOOGLE_PRODUCT_DEFINITIONS[product].label} />
                {GOOGLE_PRODUCT_DEFINITIONS[product].label}
              </label>
            ))}
          </div>
          <Button
            variant="primary"
            disabled={!products.size}
            onClick={() => window.location.assign(googleConnectUrl(workspaceId, [...products], '/settings?tab=integrations'))}
          >
            {connections.length ? 'Connect another Google account' : 'Connect Google'}
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        isOpen={disconnecting !== null}
        title={`Disconnect ${disconnecting?.email ?? 'Google'}?`}
        description="Seofied’s access is revoked at Google and syncing stops for every client linked through this account. Data already synced stays."
        confirmLabel="Disconnect"
        tone="danger"
        isBusy={disconnect.isPending}
        onConfirm={() =>
          disconnecting &&
          disconnect.mutate(disconnecting.id, {
            onSuccess: () => showToast('Google disconnected.'),
            onError: (error) => showToast(error.message),
            onSettled: () => setDisconnecting(null),
          })
        }
        onCancel={() => setDisconnecting(null)}
      />
    </Card>
  );
}
