'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/features/jobs/api/jobsApi';
import { JobStatusCode } from '@/features/jobs/types';

export function useJobMutations(jobId?: string) {
  const queryClient = useQueryClient();

  const invalidate = (id: string) => {
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
    queryClient.invalidateQueries({ queryKey: ['job', id] });
  };

  const assignMutation = useMutation({
    mutationFn: ({ jobId, providerId }: { jobId: string; providerId: string }) =>
      jobsApi.assignProvider(jobId, providerId),
    onSuccess: (_data, variables) => {
      invalidate(variables.jobId);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ jobId, newStatus, note }: { jobId: string; newStatus: JobStatusCode; note?: string }) =>
      jobsApi.updateStatus(jobId, newStatus, note),
    onSuccess: (_data, variables) => {
      invalidate(variables.jobId);
    },
  });

  return {
    assignProvider: assignMutation.mutateAsync,
    updateStatus: statusMutation.mutateAsync,
    isMutating: assignMutation.isPending || statusMutation.isPending,
    refetchJob: jobId ? () => invalidate(jobId) : () => {},
  };
}
