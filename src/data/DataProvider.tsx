'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import { RepositoryRegistry } from './RepositoryRegistry';

const RepositoryContext = createContext<RepositoryRegistry | null>(null);

function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => clientLogger.warn('A data request failed', { queryKey: JSON.stringify(query.queryKey), reason: error.message }),
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) =>
        clientLogger.error('A change could not be saved', error, { mutationKey: JSON.stringify(mutation.options.mutationKey ?? []) }),
    }),
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
      mutations: { retry: 0 },
    },
  });
}

/** Provides the query cache and the repositories to the whole app. */
export function DataProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  const [repositories] = useState(() => new RepositoryRegistry(getBrowserSupabase()));
  return (
    <QueryClientProvider client={queryClient}>
      <RepositoryContext.Provider value={repositories}>{children}</RepositoryContext.Provider>
    </QueryClientProvider>
  );
}

export function useRepositories(): RepositoryRegistry {
  const repositories = useContext(RepositoryContext);
  if (!repositories) throw new Error('useRepositories must be used inside <DataProvider>.');
  return repositories;
}
