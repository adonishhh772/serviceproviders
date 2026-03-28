'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Search } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { cn } from '@/lib/utils/cn';
import { useNotificationsFeed } from '@/features/notifications/hooks/useNotificationsFeed';

export function TopBar() {
  const session = useAuthStore((state) => state.session);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { notifications, unreadCount, markAllRead, markAsRead } = useNotificationsFeed();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-8 py-4 backdrop-blur">
      <div className="flex flex-1 items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-500">
        <Search className="h-4 w-4" />
        <input
          className="w-full bg-transparent outline-none"
          placeholder="Search jobs, providers, customers..."
          aria-label="Search dashboard"
        />
      </div>
      <div className="relative ml-6 flex items-center gap-4">
        <NotificationBell count={unreadCount} onClick={() => setNotificationsOpen((open) => !open)} />
        {notificationsOpen && (
          <NotificationPanel
            notifications={notifications}
            onClose={() => setNotificationsOpen(false)}
            markAllRead={markAllRead}
            markAsRead={markAsRead}
          />
        )}
        {session && (
          <div className="flex items-center gap-3 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white">
              {getInitials(session.user.full_name)}
            </span>
            {session.user.full_name}
          </div>
        )}
      </div>
    </header>
  );
}

function NotificationPanel({
  notifications,
  onClose,
  markAllRead,
  markAsRead,
}: {
  notifications: ReturnType<typeof useNotificationsFeed>['notifications'];
  onClose: () => void;
  markAllRead: () => void;
  markAsRead: (id: string) => void;
}) {
  return (
    <div className="absolute right-0 top-12 w-80 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900">Notifications</p>
        <button className="text-xs font-semibold text-brand-600" onClick={markAllRead}>
          Mark all read
        </button>
      </div>
      <ul className="max-h-80 space-y-3 overflow-auto">
        {notifications.length === 0 && <p className="text-xs text-slate-500">All caught up!</p>}
        {notifications.map((item) => (
          <li
            key={item.id}
            className={cn(
              'rounded-xl border px-3 py-2',
              item.is_read ? 'border-slate-100 bg-white' : 'border-brand-100 bg-brand-50/40',
            )}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              {!item.is_read && (
                <button
                  onClick={() => markAsRead(item.id)}
                  className="text-[11px] font-semibold uppercase text-brand-600"
                >
                  Mark read
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">{item.message}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-400">
              {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
            </p>
          </li>
        ))}
      </ul>
      <button className="mt-3 w-full rounded-full border border-slate-200 py-2 text-xs font-semibold text-slate-600" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

const getInitials = (name: string) => {
  const [first = '', second = ''] = name.split(' ');
  return `${first[0] ?? ''}${second[0] ?? ''}`.toUpperCase() || name.slice(0, 2).toUpperCase();
};
