'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { quotesApi } from '@/features/quotes/api/quotesApi';
import { QuoteListParams, QuoteRecord } from '@/features/quotes/types';
import { mapQuoteResponse } from '@/features/quotes/utils/mapQuote';
import { mapPaginatedResponse } from '@/types/pagination';
import { useAuthStore } from '@/store/authStore';

export function useQuotesData(params: QuoteListParams) {
  const session = useAuthStore((state) => state.session);

  const query = useQuery({
    queryKey: ['quotes', params],
    queryFn: () =>
      quotesApi.list({
        page: params.page,
        pageSize: params.pageSize,
        statuses: params.statuses,
        jobId: params.jobId,
      }),
    enabled: Boolean(session),
    select: (response) => {
      const mapped = mapPaginatedResponse(response);
      return { ...mapped, items: mapped.items.map((quote) => mapQuoteResponse(quote)) };
    },
  });

  const quotes = useMemo<QuoteRecord[]>(() => query.data?.items ?? [], [query.data]);

  return {
    quotes,
    page: query.data?.page ?? params.page,
    totalPages: query.data?.totalPages ?? 1,
    total: query.data?.total ?? 0,
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
