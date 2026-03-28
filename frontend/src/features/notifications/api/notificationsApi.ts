import { PaginatedNotifications, NotificationItem } from '@/features/notifications/types';
import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { PaginatedResponse, mapPaginatedResponse } from '@/types/pagination';

export const notificationsApi = {
  list(page = 1, pageSize = 5) {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize) }).toString();
    return authenticatedRequest<PaginatedResponse<NotificationItem>>(`/notifications?${query}`).then((response) =>
      mapPaginatedResponse(response),
    );
  },
  markAllRead() {
    return authenticatedRequest<{ updated: number }>(`/notifications/read-all`, { method: 'POST' });
  },
  markRead(notificationId: string) {
    return authenticatedRequest<NotificationItem>(`/notifications/${notificationId}/read`, { method: 'POST' });
  },
};
