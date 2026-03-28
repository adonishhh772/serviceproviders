'use client';

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { servicesApi } from '@/features/services/api/servicesApi';
import {
  ServiceCategory,
  ServiceCategoryUpsertInput,
  ServiceListParams,
  ServiceRecord,
  ServiceUpsertInput,
} from '@/features/services/types';
import { mapServiceCategory, mapServiceRecord } from '@/features/services/utils/mapService';
import { mapPaginatedResponse } from '@/types/pagination';

export function useServicesData(params: ServiceListParams) {
  const { can } = usePermissions();
  const canReadServices = can('services.read');
  const canManageServices = can('services.manage');
  const queryClient = useQueryClient();

  const categoriesQuery = useQuery({
    queryKey: ['serviceCategories'],
    queryFn: servicesApi.listCategories,
    enabled: canReadServices || canManageServices,
    select: (response) => response.map(mapServiceCategory),
  });

  const servicesQuery = useQuery({
    queryKey: ['services', params],
    queryFn: () =>
      servicesApi.listServices({
        page: params.page,
        pageSize: params.pageSize,
        categoryId: params.categoryId,
        bookingMode: params.bookingMode,
        isActive: params.isActive,
      }),
    enabled: canReadServices,
    select: (response) => mapPaginatedResponse(response),
  });

  const services = useMemo<ServiceRecord[]>(() => {
    if (!servicesQuery.data) return [];
    const categoryLookup = new Map((categoriesQuery.data ?? []).map((category) => [category.id, category.name]));
    return servicesQuery.data.items.map((item) => mapServiceRecord(item, categoryLookup.get(item.category_id) ?? '—'));
  }, [servicesQuery.data, categoriesQuery.data]);

  const upsertMutation = useMutation({
    mutationFn: async (payload: ServiceUpsertInput) => {
      const { coverageOutwards, pricingTiers, ...base } = payload;
      const requestPayload: ServiceUpsertInput = {
        ...base,
        coverageOutwards: [],
        pricingTiers: [],
      };
      const serviceResponse = payload.id
        ? await servicesApi.updateService(payload.id, requestPayload)
        : await servicesApi.createService(requestPayload);
      const serviceId = serviceResponse.id;

      await servicesApi.replaceCoverage(serviceId, coverageOutwards ?? []);
      await servicesApi.replacePricingTiers(serviceId, pricingTiers ?? []);

      return serviceResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: (payload: ServiceCategoryUpsertInput) => servicesApi.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceCategories'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (serviceId: string) => servicesApi.deleteService(serviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  return {
    canReadServices,
    canManageServices,
    services,
    categories: categoriesQuery.data ?? [],
    categoriesStatus: categoriesQuery.status,
    categoriesError: categoriesQuery.error ? categoriesQuery.error.message : null,
    refreshCategories: categoriesQuery.refetch,
    status: servicesQuery.status,
    error: servicesQuery.error ? servicesQuery.error.message : null,
    page: servicesQuery.data?.page ?? params.page,
    totalPages: servicesQuery.data?.totalPages ?? 1,
    refresh: servicesQuery.refetch,
    upsertService: upsertMutation.mutateAsync,
    isSaving: upsertMutation.isPending,
    createCategory: createCategoryMutation.mutateAsync,
    isSavingCategory: createCategoryMutation.isPending,
    deleteService: deleteMutation.mutateAsync,
    isDeletingService: deleteMutation.isPending,
  };
}
