'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/features/jobs/api/jobsApi';
import { JobListParams, JobRecord } from '@/features/jobs/types';
import { mapJobResponse } from '@/features/jobs/utils/mapJob';
import { mapPaginatedResponse } from '@/types/pagination';
import { useAuthStore } from '@/store/authStore';

export function useJobsData(params: JobListParams) {
  const session = useAuthStore((state) => state.session);

  const query = useQuery({
    queryKey: ['jobs', params],
    queryFn: () =>
      jobsApi.list({
        page: params.page,
        pageSize: params.pageSize,
        statuses: params.statuses,
        serviceId: params.serviceId,
      }),
    enabled: Boolean(session),
    select: (response) => {
      const mapped = mapPaginatedResponse(response);
      return { ...mapped, items: mapped.items.map((job) => mapJobResponse(job)) };
    },
  });

  const jobs = useMemo<JobRecord[]>(() => query.data?.items ?? [], [query.data]);

  return {
    jobs,
    page: query.data?.page ?? params.page,
    totalPages: query.data?.totalPages ?? 1,
    total: query.data?.total ?? 0,
    status: query.status,
    error: query.error ? query.error.message : null,
    refresh: query.refetch,
  };
}
