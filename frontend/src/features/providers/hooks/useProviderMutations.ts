'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { providersApi } from '@/features/providers/api/providersApi';
import { ProviderUpdateInput } from '@/features/providers/types';

type UpdateArgs = {
  providerId: string;
  payload: ProviderUpdateInput;
};

const invalidateProviderQueries = (client: ReturnType<typeof useQueryClient>, providerId: string) => {
  client.invalidateQueries({ queryKey: ['providers'] });
  client.invalidateQueries({ queryKey: ['provider', providerId] });
};

export function useProviderMutations() {
  const queryClient = useQueryClient();

  const approveMutation = useMutation({
    mutationFn: (providerId: string) => providersApi.approve(providerId),
    onSuccess: (data, providerId) => {
      queryClient.setQueryData(['provider', providerId], data);
      invalidateProviderQueries(queryClient, providerId);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (providerId: string) => providersApi.reject(providerId),
    onSuccess: (data, providerId) => {
      queryClient.setQueryData(['provider', providerId], data);
      invalidateProviderQueries(queryClient, providerId);
    },
  });

  const suspendMutation = useMutation({
    mutationFn: (providerId: string) => providersApi.suspend(providerId),
    onSuccess: (data, providerId) => {
      queryClient.setQueryData(['provider', providerId], data);
      invalidateProviderQueries(queryClient, providerId);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ providerId, payload }: UpdateArgs) => providersApi.update(providerId, payload),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(['provider', variables.providerId], data);
      invalidateProviderQueries(queryClient, variables.providerId);
    },
  });

  return {
    approveProvider: approveMutation.mutateAsync,
    rejectProvider: rejectMutation.mutateAsync,
    suspendProvider: suspendMutation.mutateAsync,
    updateProvider: updateMutation.mutateAsync,
    isMutating:
      approveMutation.isPending || rejectMutation.isPending || suspendMutation.isPending || updateMutation.isPending,
  };
}
