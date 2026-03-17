'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { providersApi } from '@/features/providers/api/providersApi';
import { ProviderListParams, ProviderProfile } from '@/features/providers/types';
import { mapProviderProfile } from '@/features/providers/utils/mapProviderProfile';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { mapPaginatedResponse } from '@/types/pagination';

export function useProvidersData(params: ProviderListParams) {
  const { can } = usePermissions();
  const canReadProviders = can('providers.read');

  const query = useQuery({
    queryKey: ['providers', params],
    queryFn: () =>
      providersApi.list({
        page: params.page,
        pageSize: params.pageSize,
        onboardingStatus: params.onboardingStatus,
        providerType: params.providerType,
        isActive: params.isActive,
      }),
    enabled: canReadProviders,
    select: (response) => {
      const mapped = mapPaginatedResponse(response);
      return { ...mapped, items: mapped.items.map(mapProviderProfile) };
    },
  });

  const providers = useMemo(() => query.data?.items ?? [], [query.data]);

  return {
    canReadProviders,
    providers,
    page: query.data?.page ?? params.page,
    totalPages: query.data?.totalPages ?? 1,
    total: query.data?.total ?? 0,
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
