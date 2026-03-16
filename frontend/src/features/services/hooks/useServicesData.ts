'use client';

import { useCallback, useMemo } from 'react';
import { Service } from '@/features/services/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { useApiData } from '@/hooks/useApiData';
import { apiClient } from '@/lib/api/client';

export function useServicesData() {
  const { can } = usePermissions();
  const canReadServices = can('services.read');
  const canManageServices = can('services.manage');

  const fetchServices = useCallback(() => apiClient.services.list(), []);
  const { data, status, error, refresh } = useApiData(fetchServices, {
    enabled: canReadServices,
  });

  const services = useMemo(() => {
    if (!canReadServices) return [];
    return data ?? [];
  }, [canReadServices, data]);

  const upsertService = useCallback(
    async (service: Service) => {
      if (!canManageServices) return;
      await apiClient.services.upsert(service);
      refresh();
    },
    [canManageServices, refresh],
  );

  return {
    services,
    canReadServices,
    canManageServices,
    status,
    error,
    refresh,
    upsertService,
  };
}
