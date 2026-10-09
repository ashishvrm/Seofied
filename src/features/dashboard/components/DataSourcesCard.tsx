'use client';

import { useState, type ReactNode } from 'react';
import { Button, ButtonLink, Card, CardHeader, useToast } from '@/components/ui';
import { useClientGoogleMutations } from '@/data/hooks/useGoogleQueries';
import { GOOGLE_PRODUCT_DEFINITIONS, type GoogleProduct, type GoogleProductStatus, type SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { routes } from '@/domain/navigation/routes';
import type { AppScreen } from '@/domain/navigation/screens';
import { formatRelativeTimeInline, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { LinkGooglePropertyDialog } from '../../integrations/LinkGooglePropertyDialog';
import { useGoogleStatuses } from '../../integrations/useGoogleStatus';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './DataSourcesCard.module.scss';

type SourceState = 'live' | 'attention' | 'off';

type SourceTile = { key: string; name: string; monogram: string; state: SourceState; stateLabel: string; detail: string; actions: ReactNode };

const GOOGLE_TILES: readonly { product: GoogleProduct; monogram: string; screen: AppScreen; query?: Record<string, string> }[] = [
  { product: 'ga4', monogram: 'GA', screen: 'analytics', query: { tab: 'ga4' } },
  { product: 'search_console', monogram: 'SC', screen: 'analytics', query: { tab: 'searchConsole' } },
  { product: 'business_profile', monogram: 'BP', screen: 'gbp' },
  { product: 'ads', monogram: 'Ad', screen: 'ads' },
];

/** Where the dashboard's numbers come from: each tool's real state, what it brings in and the next step. */
export function DataSourcesCard({ listingCount, directoryCount }: { listingCount: number; directoryCount: number }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const statusOf = useGoogleStatuses(client.id);
  const { sync } = useClientGoogleMutations(client.id);
  const { showToast } = useToast();
  const [linking, setLinking] = useState<SyncedGoogleProduct | null>(null);
  const [syncing, setSyncing] = useState<SyncedGoogleProduct | null>(null);

  const syncNow = (product: SyncedGoogleProduct) => {
    setSyncing(product);
    sync.mutate(product, {
      onSuccess: () => showToast(`${GOOGLE_PRODUCT_DEFINITIONS[product].label} synced.`),
      onError: (error) => showToast(error.message),
      onSettled: () => setSyncing(null),
    });
  };

  const googleTile = (tile: (typeof GOOGLE_TILES)[number]): SourceTile => {
    const name = GOOGLE_PRODUCT_DEFINITIONS[tile.product].label;
    const base = { key: tile.product, name, monogram: tile.monogram };
    const status: GoogleProductStatus = statusOf ? statusOf(tile.product) : { kind: 'not_connected' };
    switch (status.kind) {
      case 'not_connected':
        return {
          ...base,
          state: 'off',
          stateLabel: 'Not connected',
          detail: 'Connect Google to bring real numbers in.',
          actions: (
            <ButtonLink size="sm" variant="primary" href={routes.settings('integrations')}>
              {permissions.canManageWorkspace ? 'Connect' : 'Ask an admin'}
            </ButtonLink>
          ),
        };
      case 'awaiting_google':
        return { ...base, state: 'attention', stateLabel: 'Waiting on Google', detail: status.note, actions: null };
      case 'not_linked':
        return {
          ...base,
          state: 'attention',
          stateLabel: 'Choose a property',
          detail: `Google is connected (${status.email}). Pick ${client.name}’s ${tile.product === 'ga4' ? 'property' : 'site'}.`,
          actions:
            permissions.canEditClientData && (tile.product === 'ga4' || tile.product === 'search_console') ? (
              <Button size="sm" variant="primary" onClick={() => setLinking(tile.product === 'ga4' ? 'ga4' : 'search_console')}>
                Link property
              </Button>
            ) : null,
        };
      case 'linked': {
        const { property } = status;
        const failed = property.lastSyncStatus === 'error';
        return {
          ...base,
          state: failed ? 'attention' : 'live',
          stateLabel: failed ? 'Sync failed' : property.lastSyncedAt ? 'Syncing daily' : 'Linked',
          detail: failed
            ? property.lastSyncError || 'The last sync failed.'
            : `${property.propertyName}${property.lastSyncedAt ? ` · synced ${formatRelativeTimeInline(property.lastSyncedAt)}` : ' · not synced yet'}`,
          actions: (
            <>
              <ButtonLink size="sm" href={routes.clientScreen(client, tile.screen, tile.query)}>
                Open report
              </ButtonLink>
              {permissions.canEditClientData ? (
                <Button size="sm" variant="ghost" onClick={() => syncNow(property.product)} isBusy={syncing === property.product}>
                  Sync now
                </Button>
              ) : null}
            </>
          ),
        };
      }
    }
  };

  const tiles: SourceTile[] = [
    ...GOOGLE_TILES.map(googleTile),
    {
      key: 'listings',
      name: 'Listings',
      monogram: 'Li',
      state: listingCount ? 'live' : 'off',
      stateLabel: listingCount ? 'Tracking' : 'Not set up',
      detail: listingCount ? `${pluralize(listingCount, 'location')} tracked` : 'No locations yet.',
      actions: (
        <ButtonLink size="sm" href={routes.clientScreen(client, 'gbp')}>
          {listingCount ? 'Open listings' : 'Add locations'}
        </ButtonLink>
      ),
    },
    {
      key: 'citations',
      name: 'Citations',
      monogram: 'Ci',
      state: directoryCount ? 'live' : 'off',
      stateLabel: directoryCount ? 'Tracking' : 'Not set up',
      detail: directoryCount ? `${pluralize(directoryCount, 'directory', 'directories')} checked` : 'No directories checked yet.',
      actions: (
        <ButtonLink size="sm" href={routes.clientScreen(client, 'citations')}>
          {directoryCount ? 'Open citations' : 'Start a scan'}
        </ButtonLink>
      ),
    },
  ];
  const liveCount = tiles.filter((tile) => tile.state === 'live').length;

  return (
    <Card>
      <CardHeader
        title="Data sources"
        description={`${liveCount} of ${tiles.length} sending data`}
        action={
          <ButtonLink size="sm" variant="ghost" href={routes.settings('integrations')}>
            Manage integrations →
          </ButtonLink>
        }
      />
      <ul className={styles.sources} aria-label="Data sources">
        {tiles.map((tile) => (
          <li key={tile.key} className={classNames(styles.source, styles[tile.state])}>
            <div className={styles.heading}>
              <span className={styles.mark} aria-hidden="true">
                {tile.monogram}
              </span>
              <span className={styles.title}>
                <span className={styles.name}>{tile.name}</span>
                <span className={styles.state}>
                  <span className={styles.stateDot} aria-hidden="true" />
                  {tile.stateLabel}
                </span>
              </span>
            </div>
            <p className={styles.detail}>{tile.detail}</p>
            {tile.actions ? <div className={styles.actions}>{tile.actions}</div> : null}
          </li>
        ))}
      </ul>
      <LinkGooglePropertyDialog clientId={client.id} clientName={client.name} product={linking} onClose={() => setLinking(null)} />
    </Card>
  );
}
