'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/features/services/api/servicesApi';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { mapServiceCategory } from '@/features/services/utils/mapService';

export type ServiceOption = {
  id: string;
  name: string;
  categoryName: string;
};

export function useServiceOptions(enabled: boolean) {
  const { can } = usePermissions();
  const canReadServices = can('services.read');

  const categoriesQuery = useQuery({
    queryKey: ['serviceOptions', 'categories'],
    queryFn: servicesApi.listCategories,
    enabled: enabled && canReadServices,
    select: (response) => response.map(mapServiceCategory),
  });

  const servicesQuery = useQuery({
    queryKey: ['serviceOptions', 'services'],
    queryFn: () =>
      servicesApi.listServices({
        page: 1,
        pageSize: 100,
        isActive: true,
      }),
    enabled: enabled && canReadServices,
  });

  const options = useMemo<ServiceOption[]>(() => {
    if (!servicesQuery.data) return [];
    const categories = new Map((categoriesQuery.data ?? []).map((category) => [category.id, category.name]));
    return servicesQuery.data.items.map((service) => ({
      id: service.id,
      name: service.name,
      categoryName: categories.get(service.category_id) ?? 'Uncategorized',
    }));
  }, [servicesQuery.data, categoriesQuery.data]);

  const isLoading = servicesQuery.status === 'pending' || categoriesQuery.status === 'pending';
  const error = servicesQuery.error?.message ?? categoriesQuery.error?.message ?? null;

  const refresh = () => {
    servicesQuery.refetch();
    categoriesQuery.refetch();
  };

  return {
    options,
    isLoading,
    error,
    refresh,
    canReadServices,
  };
}
