'use client';

import { ReactNode, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import type { NotificationItem } from '@/features/notifications/types';
import { useAuthStore } from '@/store/authStore';

type Props = {
  children: ReactNode;
};

const tabs = [
  { href: '/account', label: 'Overview' },
  { href: '/account/bookings', label: 'Bookings' },
  { href: '/account/settings', label: 'Settings' },
];

export function AccountShell({ children }: Props) {
  const session = useAuthStore((state) => state.session);
  const queryClient = useQueryClient();
  const displayName = useMemo(() => session?.user.full_name ?? 'there', [session]);
  const pathname = usePathname();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<NotificationItem>).detail;
      if (!detail) return;
      if (detail.related_entity_type !== 'job') return;
      if (!['job_status', 'job_assignment', 'job_request', 'job_message'].includes(detail.type)) return;
      queryClient.invalidateQueries({ queryKey: ['account', 'bookings'] });
      if (detail.related_entity_id) {
        queryClient.invalidateQueries({ queryKey: ['account', 'booking', detail.related_entity_id] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['account', 'booking'] });
      }
    };
    window.addEventListener('app-notification', handler as EventListener);
    return () => {
      window.removeEventListener('app-notification', handler as EventListener);
    };
  }, [queryClient]);
  const activeTab = useMemo(() => {
    if (!pathname) return '/account';
    const exactMatch = tabs.find((tab) => tab.href === pathname);
    if (exactMatch) return exactMatch.href;
    const prefixMatch = tabs
      .filter((tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0];
    return prefixMatch?.href ?? '/account';
  }, [pathname]);

  return (
    <PublicPageContainer className="space-y-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Account</p>
          <h1 className="text-3xl font-semibold text-slate-900">Welcome back, {displayName.split(' ')[0]}</h1>
        </div>
        <Link href="/support" className="text-sm font-semibold text-brand-600">
          Need help?
        </Link>
      </div>
      <div className="rounded-3xl border border-slate-100 bg-white p-2">
        <nav className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                activeTab === tab.href ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-900/5">{children}</div>
    </PublicPageContainer>
  );
}
