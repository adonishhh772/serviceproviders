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

  const deleteMutation = useMutation({
    mutationFn: (targetJobId: string) => jobsApi.deleteJob(targetJobId),
    onSuccess: (_data, variables) => {
      invalidate(variables);
    },
  });

  const handoverMutation = useMutation({
    mutationFn: (targetJobId: string) => jobsApi.handoverMessaging(targetJobId),
    onSuccess: (_data, variables) => {
      invalidate(variables);
    },
  });

  return {
    assignProvider: assignMutation.mutateAsync,
    updateStatus: statusMutation.mutateAsync,
    deleteJob: deleteMutation.mutateAsync,
    handoverMessaging: handoverMutation.mutateAsync,
    isAssigning: assignMutation.isPending,
    isUpdatingStatus: statusMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isHandingOverMessaging: handoverMutation.isPending,
    isMutating: assignMutation.isPending || statusMutation.isPending || deleteMutation.isPending,
    refetchJob: jobId ? () => invalidate(jobId) : () => {},
  };
}
