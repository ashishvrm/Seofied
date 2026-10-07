'use client';

import { useState } from 'react';
import { Button, ButtonLink, NoticeBanner } from '@/components/ui';
import { useIntegrationsQuery } from '@/data/hooks/useIntegrationQueries';
import { integrationDefinition, isConnected } from '@/domain/integrations/integrationCatalog';
import { routes } from '@/domain/navigation/routes';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { ConnectIntegrationDialog } from './ConnectIntegrationDialog';

type IntegrationBannerProps = {
  providerKey: string;
  /** What connecting replaces, e.g. "Connect Google Ads to replace estimates with your real spend." */
  children: string;
};

/**
 * Nudges the team to connect the tool a screen depends on; disappears once it is connected.
 * Admins connect in place, everyone else is pointed at the integrations settings.
 */
export function IntegrationBanner({ providerKey, children }: IntegrationBannerProps) {
  const { session, permissions } = useWorkspace();
  const integrationsQuery = useIntegrationsQuery(session.membership.workspaceId);
  const [connectingKey, setConnectingKey] = useState<string | null>(null);
  const provider = integrationDefinition(providerKey);

  if (!integrationsQuery.data || isConnected(integrationsQuery.data, providerKey)) return null;

  return (
    <>
      <NoticeBanner
        action={
          permissions.canManageWorkspace ? (
            <Button size="sm" variant="primary" onClick={() => setConnectingKey(providerKey)}>
              Connect {provider.name}
            </Button>
          ) : (
            <ButtonLink size="sm" href={routes.settings('integrations')}>
              Ask an admin
            </ButtonLink>
          )
        }
      >
        {children}
      </NoticeBanner>
      <ConnectIntegrationDialog providerKey={connectingKey} onClose={() => setConnectingKey(null)} />
    </>
  );
}
