/**
 * TanStack Query cache keys. Every key starts with its owner (session, workspace or client) so a
 * whole client's cache can be invalidated at once.
 */
export const queryKeys = {
  session: () => ['session'] as const,
  clients: (workspaceId: string) => ['workspace', workspaceId, 'clients'] as const,
  workspace: (workspaceId: string) => ['workspace', workspaceId] as const,
  workspaceDataset: (workspaceId: string, key: string) => ['workspace', workspaceId, 'dataset', key] as const,
  client: (clientId: string) => ['client', clientId] as const,
  clientSites: (clientId: string) => ['client', clientId, 'sites'] as const,
  /** Open-work counts behind the sidebar badges; invalidate after any change to that work. */
  clientWorkload: (clientId: string) => ['client', clientId, 'workload'] as const,
  clientDataset: (clientId: string, key: string) => ['client', clientId, 'dataset', key] as const,
};
