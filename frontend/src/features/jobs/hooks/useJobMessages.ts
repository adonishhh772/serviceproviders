'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jobMessagesApi, JobMessageChannel } from '@/features/jobs/api/jobMessagesApi';
import { NotificationItem } from '@/features/notifications/types';

type Options = {
  channel?: JobMessageChannel;
};

export function useJobMessages(jobId: string | undefined, options?: Options) {
  const queryClient = useQueryClient();
  const channel = options?.channel;
  const query = useQuery({
    queryKey: ['job-messages', jobId, channel ?? 'all'],
    queryFn: () => jobMessagesApi.list(jobId!, channel),
    enabled: Boolean(jobId),
  });

  const mutation = useMutation({
    mutationFn: ({ body, channel: override }: { body: string; channel?: JobMessageChannel }) =>
      jobMessagesApi.create(jobId!, body, override ?? channel ?? 'provider'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-messages', jobId] });
    },
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!jobId) return;
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<NotificationItem>).detail;
      if (!detail) return;
      if (detail.type !== 'job_message') return;
      if (detail.related_entity_type !== 'job') return;
      if (!detail.related_entity_id || detail.related_entity_id !== jobId) return;
      queryClient.invalidateQueries({ queryKey: ['job-messages', jobId] });
    };
    window.addEventListener('app-notification', handler as EventListener);
    return () => {
      window.removeEventListener('app-notification', handler as EventListener);
    };
  }, [jobId, queryClient]);

  return {
    messages: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refresh: query.refetch,
    sendMessage: (body: string, overrideChannel?: JobMessageChannel) =>
      mutation.mutate({ body, channel: overrideChannel }),
    isSending: mutation.isPending,
  };
}
