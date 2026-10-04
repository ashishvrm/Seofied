'use client';

import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

type OptimisticListMutationOptions<TItem, TVariables, TResult> = {
  queryKey: QueryKey;
  mutationKey: readonly string[];
  mutationFn: (variables: TVariables) => Promise<TResult>;
  /** Applies the change to the cached list before the server confirms it. */
  applyOptimistically: (items: TItem[], variables: TVariables) => TItem[];
  /** Other queries to refresh once the change settles (e.g. sidebar counts). */
  alsoInvalidate?: QueryKey[];
};

/**
 * A mutation on a cached list that updates the UI immediately and rolls back if saving fails.
 * Used by every screen that edits rows in place (toggles, resolves, renames…).
 */
export function useOptimisticListMutation<TItem, TVariables, TResult = void>({
  queryKey,
  mutationKey,
  mutationFn,
  applyOptimistically,
  alsoInvalidate = [],
}: OptimisticListMutationOptions<TItem, TVariables, TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey,
    mutationFn,
    onMutate: async (variables: TVariables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TItem[]>(queryKey);
      queryClient.setQueryData<TItem[]>(queryKey, (items) => (items ? applyOptimistically(items, variables) : items));
      return { previous };
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(queryKey, context?.previous),
    onSettled: () => Promise.all(alsoInvalidate.map((key) => queryClient.invalidateQueries({ queryKey: key }))),
  });
}
