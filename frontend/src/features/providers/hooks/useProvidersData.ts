'use client';

import { useCallback, useMemo } from 'react';
import { Provider } from '@/features/providers/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { useApiData } from '@/hooks/useApiData';
import { apiClient } from '@/lib/api/client';

export function useProvidersData() {
  const { can } = usePermissions();
  const canReadProviders = can('providers.read');

  const fetchProviders = useCallback(() => apiClient.providers.list(), []);
  const { data, status, error, refresh } = useApiData(fetchProviders, {
    enabled: canReadProviders,
  });

  const providers = useMemo<Provider[]>(() => {
    if (!canReadProviders) return [];
    return data ?? [];
  }, [canReadProviders, data]);

  const getProviderById = useCallback(
    (id: string) => providers.find((provider) => provider.id === id),
    [providers],
  );

  return {
    canReadProviders,
    providers,
    status,
    error,
    refresh,
    getProviderById,
  };
}
