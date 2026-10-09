'use client';

import { useClientGooglePropertiesQuery, useGoogleConnectionsQuery } from '@/data/hooks/useGoogleQueries';
import { googleProductStatus, type GoogleProduct, type GoogleProductStatus } from '@/domain/integrations/googleProducts';
import { useWorkspace } from '../workspace/WorkspaceProvider';

/** Where the client stands with each Google product, or null while loading. */
export function useGoogleStatuses(clientId: string): ((product: GoogleProduct) => GoogleProductStatus) | null {
  const { session } = useWorkspace();
  const connections = useGoogleConnectionsQuery(session.membership.workspaceId);
  const properties = useClientGooglePropertiesQuery(clientId);
  if (!connections.data || !properties.data) return null;
  return (product) => googleProductStatus(product, connections.data, properties.data);
}

/** The Google connect flow is a full-page round trip to Google and back to this page. */
export function googleConnectUrl(workspaceId: string, products: readonly GoogleProduct[], returnTo: string): string {
  const query = new URLSearchParams({ workspaceId, products: products.join(','), returnTo });
  return `/api/integrations/google/connect?${query.toString()}`;
}
