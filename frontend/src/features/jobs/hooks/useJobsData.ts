'use client';

import { useCallback, useMemo } from 'react';
import { Job } from '@/features/jobs/types';
import { useAuthStore } from '@/store/authStore';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { useApiData } from '@/hooks/useApiData';
import { apiClient } from '@/lib/api/client';

export function useJobsData() {
  const session = useAuthStore((state) => state.session);
  const { can } = usePermissions();
  const canReadAll = can('jobs.read_all');

  const fetchJobs = useCallback(() => apiClient.jobs.list(), []);
  const { data, status, error, refresh } = useApiData(fetchJobs, { enabled: Boolean(session) });

  const jobs = useMemo(() => {
    if (!session) return [];
    const dataset = data ?? [];
    if (canReadAll) return dataset;
    return dataset.filter((job) => job.assignedProvider.id === session.user.id);
  }, [canReadAll, data, session]);

  const getJobById = useCallback(
    (id: string): Job | undefined => jobs.find((job) => job.id === id),
    [jobs],
  );

  return {
    jobs,
    status,
    error,
    refresh,
    getJobById,
  };
}
