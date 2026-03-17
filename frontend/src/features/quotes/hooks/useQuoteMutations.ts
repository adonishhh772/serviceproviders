'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { quotesApi } from '@/features/quotes/api/quotesApi';

export function useQuoteMutations(quoteId?: string) {
  const queryClient = useQueryClient();

  const invalidate = (id: string) => {
    queryClient.invalidateQueries({ queryKey: ['quotes'] });
    queryClient.invalidateQueries({ queryKey: ['quote', id] });
  };

  const updateMutation = useMutation({
    mutationFn: ({ quoteId, amount }: { quoteId: string; amount: number }) =>
      quotesApi.update(quoteId, { amount }),
    onSuccess: (_data, variables) => invalidate(variables.quoteId),
  });

  const submitMutation = useMutation({
    mutationFn: (quoteId: string) => quotesApi.submit(quoteId),
    onSuccess: (_data, quoteId) => invalidate(quoteId),
  });

  const withdrawMutation = useMutation({
    mutationFn: (quoteId: string) => quotesApi.withdraw(quoteId),
    onSuccess: (_data, quoteId) => invalidate(quoteId),
  });

  return {
    updateQuote: updateMutation.mutateAsync,
    submitQuote: submitMutation.mutateAsync,
    withdrawQuote: withdrawMutation.mutateAsync,
    isMutating: updateMutation.isPending || submitMutation.isPending || withdrawMutation.isPending,
    refetchQuote: quoteId ? () => invalidate(quoteId) : () => {},
  };
}
