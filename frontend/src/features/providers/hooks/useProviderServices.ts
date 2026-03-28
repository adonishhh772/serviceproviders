'use client';

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { providersApi } from '@/features/providers/api/providersApi';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import {
  ProviderServiceAssignment,
  ProviderServiceAssignmentInput,
} from '@/features/providers/types';
import { mapProviderServiceAssignment } from '@/features/providers/utils/mapProviderProfile';

export function useProviderServices(providerId: string, enabled = true) {
  const { can } = usePermissions();
  const canManageProviders = can('providers.write');
  const queryClient = useQueryClient();

  const assignmentsQuery = useQuery({
    queryKey: ['providerServices', providerId],
    queryFn: () => providersApi.listServices(providerId),
    enabled: Boolean(providerId) && enabled && canManageProviders,
    select: (response) => response.map(mapProviderServiceAssignment),
  });

  const mutation = useMutation({
    mutationFn: (assignments: ProviderServiceAssignmentInput[]) =>
      providersApi.replaceServices(providerId, assignments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providerServices', providerId] });
    },
  });

  const assignments = useMemo<ProviderServiceAssignment[]>(() => assignmentsQuery.data ?? [], [assignmentsQuery.data]);

  return {
    canManageProviders,
    assignments,
    status: assignmentsQuery.status,
    error: assignmentsQuery.error ? assignmentsQuery.error.message : null,
    refresh: assignmentsQuery.refetch,
    saveAssignments: mutation.mutateAsync,
    isSaving: mutation.isPending,
  };
}
