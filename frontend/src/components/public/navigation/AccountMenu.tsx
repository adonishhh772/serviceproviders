'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { useNotificationsFeed } from '@/features/notifications/hooks/useNotificationsFeed';
import { useAuthStore } from '@/store/authStore';

export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const { notifications, unreadCount, markAllRead, markAsRead } = useNotificationsFeed();
  const previewNotifications = notifications.slice(0, 3);
  const displayCount = unreadCount > 9 ? '9+' : String(unreadCount);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          SA
        </span>
        <span className="flex items-center gap-2">
          Account
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold uppercase text-white">
              {displayCount}
            </span>
          )}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
          <div className="mb-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <span>Live updates</span>
              <button
                type="button"
                className="text-brand-600 disabled:text-slate-300"
                onClick={() => markAllRead()}
                disabled={unreadCount === 0}
              >
                Mark all read
              </button>
            </div>
            {previewNotifications.length === 0 ? (
              <p className="text-xs text-slate-500">No new notifications yet.</p>
            ) : (
              <ul className="space-y-2">
                {previewNotifications.map((notification) => (
                  <li
                    key={notification.id}
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      notification.is_read ? 'border-transparent bg-white/80' : 'border-brand-100 bg-brand-50/80'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{notification.title}</p>
                    <p className="text-slate-600">{notification.message}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] uppercase tracking-wide text-slate-400">
                      <span>{formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}</span>
                      {!notification.is_read && (
                        <button
                          type="button"
                          className="font-semibold text-brand-600"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {notifications.length > previewNotifications.length && (
              <p className="mt-2 text-[11px] text-slate-400">Showing latest {previewNotifications.length} updates</p>
            )}
          </div>
          <Link href="/account" className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50">
            Dashboard
          </Link>
          <Link href="/account/bookings" className="block rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50">
            My bookings
          </Link>
          <button
            className="w-full rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-slate-50"
            onClick={() => {
              logout();
              setOpen(false);
              router.push('/login');
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
