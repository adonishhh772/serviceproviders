'use client';

import { useQuery } from '@tanstack/react-query';
import { quotesApi } from '@/features/quotes/api/quotesApi';
import { mapQuoteResponse } from '@/features/quotes/utils/mapQuote';
import { useAuthStore } from '@/store/authStore';

export function useQuote(quoteId: string) {
  const session = useAuthStore((state) => state.session);

  const query = useQuery({
    queryKey: ['quote', quoteId],
    queryFn: () => quotesApi.get(quoteId),
    enabled: Boolean(session) && Boolean(quoteId),
    select: (response) => mapQuoteResponse(response),
  });

  return {
    quote: query.data ?? null,
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
