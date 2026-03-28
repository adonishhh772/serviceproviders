'use client';

import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/features/jobs/api/jobsApi';
import { mapJobResponse } from '@/features/jobs/utils/mapJob';
import { hasAnyPermission } from '@/features/rbac/utils/permissions';
import { useAuthStore } from '@/store/authStore';

export function useJob(jobId: string) {
  const session = useAuthStore((state) => state.session);
  const isProviderView = hasAnyPermission(session?.user.permissions ?? [], ['jobs.read_own']) &&
    !hasAnyPermission(session?.user.permissions ?? [], ['jobs.read_all']);

  const query = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => jobsApi.get(jobId),
    enabled: Boolean(session) && Boolean(jobId),
    select: (response) => mapJobResponse({ ...response, hideCustomerDetails: isProviderView }),
  });

  return {
    job: query.data ?? null,
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
