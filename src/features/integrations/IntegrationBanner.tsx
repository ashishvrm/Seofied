'use client';

import { useState } from 'react';
import { Button, ButtonLink, NoticeBanner } from '@/components/ui';
import { googleProductForIntegration, isSyncedGoogleProduct, type SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { routes } from '@/domain/navigation/routes';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { LinkGooglePropertyDialog } from './LinkGooglePropertyDialog';
import { useGoogleStatuses } from './useGoogleStatus';

type IntegrationBannerProps = {
  /** The integrations-catalog key of the Google product the screen depends on. */
  providerKey: string;
  /** What connecting brings, e.g. "Connect Google Ads to replace estimates with your real spend." */
  children: string;
};

/**
 * Tells the team what's missing before a screen shows real data: connecting Google (admins), linking
 * this client's property (editors), or waiting on Google. Disappears once data is syncing.
 */
export function IntegrationBanner({ providerKey, children }: IntegrationBannerProps) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const statusOf = useGoogleStatuses(client.id);
  const [linking, setLinking] = useState<SyncedGoogleProduct | null>(null);
  const product = googleProductForIntegration(providerKey);
  if (!product || !statusOf) return null;
  const status = statusOf(product);

  if (status.kind === 'linked') {
    if (status.property.lastSyncStatus !== 'error') return null;
    return (
      <NoticeBanner tone="warning" lead="The last sync failed.">
        {status.property.lastSyncError || 'Try syncing again from the Dashboard.'}
      </NoticeBanner>
    );
  }
  if (status.kind === 'awaiting_google') return <NoticeBanner lead={`Connected as ${status.email}.`}>{status.note}</NoticeBanner>;

  const action =
    status.kind === 'not_linked' ? (
      permissions.canEditClientData && isSyncedGoogleProduct(product) ? (
        <Button size="sm" variant="primary" onClick={() => setLinking(product)}>
          Link {client.name}’s property
        </Button>
      ) : null
    ) : permissions.canManageWorkspace ? (
      <ButtonLink size="sm" variant="primary" href={routes.settings('integrations')}>
        Connect Google
      </ButtonLink>
    ) : (
      <ButtonLink size="sm" href={routes.settings('integrations')}>
        Ask an admin
      </ButtonLink>
    );

  return (
    <>
      <NoticeBanner action={action}>
        {status.kind === 'not_linked' ? `Google is connected; choose which property is ${client.name}’s to sync real data.` : children}
      </NoticeBanner>
      <LinkGooglePropertyDialog clientId={client.id} clientName={client.name} product={linking} onClose={() => setLinking(null)} />
    </>
  );
}
