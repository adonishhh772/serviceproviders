'use client';

import { useQuery } from '@tanstack/react-query';
import { providersApi } from '@/features/providers/api/providersApi';
import { mapProviderProfile } from '@/features/providers/utils/mapProviderProfile';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

export function useProviderProfile(providerId: string) {
  const { can } = usePermissions();
  const canReadProviders = can('providers.read');

  const query = useQuery({
    queryKey: ['provider', providerId],
    queryFn: () => providersApi.get(providerId),
    enabled: canReadProviders && Boolean(providerId),
    select: mapProviderProfile,
  });

  return {
    canReadProviders,
    provider: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error ? query.error.message : null,
    refetch: query.refetch,
  };
}
