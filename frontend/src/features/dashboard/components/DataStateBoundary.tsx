import { ReactNode } from 'react';
import { LoadingState } from '@/components/shared/LoadingState';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';

interface Props {
  children: ReactNode;
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  loadingLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function DataStateBoundary({
  children,
  isLoading,
  error,
  isEmpty,
  emptyTitle = 'Nothing to show yet',
  emptyDescription,
  loadingLabel,
  onRetry,
  retryLabel = 'Retry',
}: Props) {
  if (isLoading) {
    return <LoadingState label={loadingLabel} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load data"
        description={error}
        action={
          onRetry && (
            <button
              onClick={onRetry}
              className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow"
            >
              {retryLabel}
            </button>
          )
        }
      />
    );
  }

  if (isEmpty) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return <>{children}</>;
}
