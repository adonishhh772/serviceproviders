'use client';

import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/features/notifications/api/notificationsApi';
import { NotificationItem, PaginatedNotifications } from '@/features/notifications/types';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL, API_PREFIX } from '@/lib/api/httpClient';

export function useNotificationsFeed(pageSize = 5) {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.session?.tokens.accessToken);
  const query = useQuery({
    queryKey: ['notifications', pageSize],
    queryFn: () => notificationsApi.list(1, pageSize),
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!accessToken) return;
    const base = API_BASE_URL.replace(/\/$/, '');
    const streamUrl = `${base}${API_PREFIX}/notifications/stream?token=${encodeURIComponent(accessToken)}`;
    const source = new EventSource(streamUrl);
    source.onmessage = (event) => {
      if (!event.data) return;
      const payload = JSON.parse(event.data) as NotificationItem;
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent<NotificationItem>('app-notification', { detail: payload }));
      }
      queryClient.setQueryData<PaginatedNotifications | undefined>(['notifications', pageSize], (current) => {
        if (!current) {
          void queryClient.invalidateQueries({ queryKey: ['notifications'] });
          return current;
        }
        const nextNotifications = [payload, ...(current.items ?? [])].slice(0, current.pageSize);
        return { ...current, items: nextNotifications, total: current.total + 1 };
      });
    };
    source.onerror = () => {
      source.close();
    };
    return () => {
      source.close();
    };
  }, [accessToken, pageSize, queryClient]);

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markSingleMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const notifications = query.data?.items ?? [];
  const unreadCount = notifications.filter((notification) => !notification.is_read).length;

  return {
    notifications,
    unreadCount,
    isLoading: query.isLoading,
    error: query.error,
    refresh: query.refetch,
    markAllRead: () => markAllMutation.mutate(),
    markAsRead: (id: string) => markSingleMutation.mutate(id),
  };
}
