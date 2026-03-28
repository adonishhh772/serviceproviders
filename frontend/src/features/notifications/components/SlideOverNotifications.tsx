'use client';

import { formatDistanceToNow } from 'date-fns';
import { useNotificationsFeed } from '@/features/notifications/hooks/useNotificationsFeed';
import { cn } from '@/lib/utils/cn';

type Props = {
  open: boolean;
  onClose: () => void;
  notifications: ReturnType<typeof useNotificationsFeed>['notifications'];
  markAllRead: () => void;
  markAsRead: (id: string) => void;
};

export function SlideOverNotifications({ open, onClose, notifications, markAllRead, markAsRead }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside
        className="relative h-full w-full max-w-md border-l border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-900">Notifications</p>
            <p className="text-xs text-slate-500">Live alerts across your jobs and providers.</p>
          </div>
          <button className="text-sm font-semibold text-brand-600" onClick={markAllRead}>
            Mark all read
          </button>
        </div>
        <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
          {notifications.length === 0 && (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              No notifications yet.
            </p>
          )}
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={cn(
                'rounded-2xl border px-4 py-3 shadow-sm',
                notification.is_read
                  ? 'border-slate-200 bg-white'
                  : 'border-brand-200 bg-brand-50/40'
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">{notification.title}</h3>
                {!notification.is_read && (
                  <button
                    className="text-[11px] font-semibold uppercase text-brand-600"
                    onClick={() => markAsRead(notification.id)}
                  >
                    Mark read
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-600">{notification.message}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">
                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
              </p>
            </article>
          ))}
        </div>
        <button
          className="mt-4 w-full rounded-full border border-slate-200 py-2 text-sm font-semibold text-slate-600"
          onClick={onClose}
        >
          Close
        </button>
      </aside>
    </div>
  );
}
