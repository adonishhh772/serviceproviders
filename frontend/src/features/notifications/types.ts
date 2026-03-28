import { PaginatedResult } from '@/types/pagination';

export type NotificationItem = {
  id: string;
  user_id?: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  related_entity_type?: string | null;
  related_entity_id?: string | null;
  created_at: string;
};

export type PaginatedNotifications = PaginatedResult<NotificationItem>;
