import type { ReactNode } from 'react';
import { EmptyState } from '../ui/EmptyState/EmptyState';
import { LoadingState } from '../ui/LoadingState/LoadingState';

type QueryLike<TData> = { data: TData | undefined; isPending: boolean; isError: boolean; refetch: () => unknown };

type QueryBoundaryProps<TData> = {
  query: QueryLike<TData>;
  /** Shown when the query succeeded but there is nothing to show (e.g. a dataset not imported yet). */
  emptyMessage?: string;
  isEmpty?: (data: TData) => boolean;
  loadingMessage?: string;
  children: (data: NonNullable<TData>) => ReactNode;
};

/** Renders loading, error and empty states the same way everywhere, and the content once data is ready. */
export function QueryBoundary<TData>({ query, emptyMessage = 'No data yet.', isEmpty, loadingMessage, children }: QueryBoundaryProps<TData>) {
  if (query.isPending) return <LoadingState message={loadingMessage} />;
  if (query.isError)
    return (
      <EmptyState
        tone="error"
        message="We couldn’t load this. Check your connection and try again."
        actionLabel="Try again"
        onAction={() => void query.refetch()}
      />
    );
  const data = query.data;
  if (data === null || data === undefined || (isEmpty && isEmpty(data))) return <EmptyState message={emptyMessage} />;
  return <>{children(data as NonNullable<TData>)}</>;
}
