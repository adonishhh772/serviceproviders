'use client';

import { useCallback, useMemo } from 'react';
import { Quote } from '@/features/quotes/types';
import { useAuthStore } from '@/store/authStore';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { useApiData } from '@/hooks/useApiData';
import { apiClient } from '@/lib/api/client';

export function useQuotesData() {
  const session = useAuthStore((state) => state.session);
  const { can } = usePermissions();
  const canReadAll = can('quotes.read_all');

  const fetchQuotes = useCallback(() => apiClient.quotes.list(), []);
  const { data, status, error, refresh } = useApiData(fetchQuotes, { enabled: Boolean(session) });

  const quotes = useMemo(() => {
    if (!session) return [];
    const dataset = data ?? [];
    if (canReadAll) return dataset;
    return dataset.filter((quote) => quote.provider.id === session.user.id);
  }, [canReadAll, data, session]);

  const getQuoteById = useCallback(
    (id: string): Quote | undefined => quotes.find((quote) => quote.id === id),
    [quotes],
  );

  return {
    quotes,
    status,
    error,
    refresh,
    getQuoteById,
  };
}
