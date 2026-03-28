'use client';

import { useQuery } from '@tanstack/react-query';
import { providersApi } from '@/features/providers/api/providersApi';
import { mapProviderProfile } from '@/features/providers/utils/mapProviderProfile';
import { ProviderProfile } from '@/features/providers/types';

export function useProviderOptions(enabled: boolean) {
  const query = useQuery({
    queryKey: ['provider-options'],
    queryFn: async () => {
      const response = await providersApi.list({ page: 1, pageSize: 100, onboardingStatus: 'approved', isActive: true });
      return response.items.map(mapProviderProfile);
    },
    enabled,
  });

  return {
    providers: query.data ?? [],
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
